import { useState } from 'react';
import { Container, Row, Col, Card, Form } from 'react-bootstrap';
import { FiCalendar, FiClock, FiDollarSign } from 'react-icons/fi';
import { useMonthlyPayments } from '../features/payments/hooks/usePayments';
import type { MonthlyPayment, PaymentMethod } from '../features/payments/api/paymentsApi';
import ResponsiveTable, { type Column } from '../components/ResponsiveTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import StatCard from '../components/StatCard';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const YEARS_BACK = 5;

const METHOD_LABELS: Record<PaymentMethod, string> = {
  Cash: 'Efectivo',
  Card: 'Tarjeta',
  Transfer: 'Transferencia',
};

const formatMoney = (value: number) => `$${value.toLocaleString('es-MX')}`;
const formatDate = (value: string) => new Date(value).toLocaleDateString('es-MX');

const columns: Column<MonthlyPayment>[] = [
  { key: 'date', header: 'Fecha', render: (p) => formatDate(p.paymentDate) },
  { key: 'customer', header: 'Cliente', render: (p) => p.customerName, isCardTitle: true },
  { key: 'seller', header: 'Vendedor', render: (p) => p.sellerName || 'Sin asignar' },
  {
    key: 'detail',
    header: 'Detalles',
    render: (p) => (
      <>
        <div>Venta #{p.saleId} · {formatMoney(p.saleTotal)}</div>
        <small className="text-muted d-block">{p.productDescription}</small>
        <small className="text-muted d-block">
          {METHOD_LABELS[p.paymentMethod] ?? p.paymentMethod}
          {p.reference && ` · ${p.reference}`}
        </small>
      </>
    ),
  },
  {
    key: 'amount',
    header: 'Abono',
    render: (p) => <span className="text-success fw-semibold">{formatMoney(p.amount)}</span>,
  },
  {
    key: 'balance',
    header: 'Saldo total',
    render: (p) => (
      <span className={`fw-semibold ${p.customerBalance > 0 ? 'text-danger' : 'text-success'}`}>
        {formatMoney(p.customerBalance)}
      </span>
    ),
  },
];

export default function MonthlyPaymentsPage() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(today.getMonth() + 1);
  const { data: payments = [], isLoading, error, refetch } = useMonthlyPayments(year, month);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);
  const lastPayment = payments[0];
  const period = `${MONTHS[month - 1]} ${year}`;

  return (
    <Container fluid className="py-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-0">Abonos del mes</h2>
        <p className="text-muted mb-0">Abonos registrados en {period}, del más reciente al más antiguo</p>
      </div>

      <Card className="mb-3 border-0 shadow-sm">
        <Card.Body className="py-3">
          <Row className="g-2">
            <Col xs={7} md={3}>
              <Form.Select aria-label="Mes" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {MONTHS.map((name, index) => (
                  <option key={name} value={index + 1}>{name}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={5} md={2}>
              <Form.Select aria-label="Año" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {Array.from({ length: YEARS_BACK + 1 }, (_, index) => currentYear - index).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {isLoading ? (
        <LoadingSpinner message="Cargando abonos..." />
      ) : error ? (
        <ErrorAlert error={error} title="Error al cargar abonos" onRetry={refetch} />
      ) : (
        <>
          <Row className="g-3 mb-4">
            <Col xs={12} md={4}>
              <StatCard
                title="Total abonado"
                value={formatMoney(total)}
                icon={<FiDollarSign size={20} />}
                variant="success"
              />
            </Col>
            <Col xs={12} md={4}>
              <StatCard
                title="Abonos registrados"
                value={payments.length}
                icon={<FiCalendar size={20} />}
                variant="primary"
              />
            </Col>
            <Col xs={12} md={4}>
              <StatCard
                title={lastPayment
                  ? `Último abono: ${lastPayment.customerName}, ${formatDate(lastPayment.paymentDate)}`
                  : 'Último abono'}
                value={lastPayment ? formatMoney(lastPayment.amount) : 'Sin abonos'}
                icon={<FiClock size={20} />}
                variant="warning"
              />
            </Col>
          </Row>

          <Card className="border-0 shadow-sm">
            <Card.Body className="p-0">
              <ResponsiveTable
                columns={columns}
                data={payments}
                keyExtractor={(p) => p.id}
                emptyMessage={`No hay abonos registrados en ${period}.`}
              />
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
}
