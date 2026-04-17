require('dotenv').config();
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const databaseUrl = process.env.DATABASE_URL || 'file:./medical.db';
console.log('Connecting to database:', databaseUrl);

const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});
const prisma = new PrismaClient({ adapter });
const app = express();

app.use(express.json());

// ==================== PATIENTS ENDPOINTS ====================

// Get all patients
app.get('/patients', async (req, res) => {
  try {
    const patients = await prisma.patient.findMany({
      include: {
        appointments: true,
        consultations: true,
        billings: true
      }
    });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get patient by ID
app.get('/patients/:id', async (req, res) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        appointments: {
          include: {
            consultation: true
          }
        },
        consultations: {
          include: {
            billing: true
          }
        },
        billings: {
          include: {
            consultation: true
          }
        }
      }
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new patient
app.post('/patients', async (req, res) => {
  try {
    const patient = await prisma.patient.create({
      data: req.body
    });
    res.status(201).json(patient);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update patient
app.put('/patients/:id', async (req, res) => {
  try {
    const patient = await prisma.patient.update({
      where: { id: Number(req.params.id) },
      data: req.body
    });
    res.json(patient);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete patient
app.delete('/patients/:id', async (req, res) => {
  try {
    await prisma.patient.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Search patients by name or CIN
app.get('/patients/search/:query', async (req, res) => {
  try {
    const patients = await prisma.patient.findMany({
      where: {
        OR: [
          { name: { contains: req.params.query } },
          { cin: { contains: req.params.query } }
        ]
      }
    });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== APPOINTMENTS ENDPOINTS ====================

// Get all appointments
app.get('/appointments', async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      include: {
        patient: true,
        consultation: true
      },
      orderBy: {
        date_time: 'desc'
      }
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get appointment by ID
app.get('/appointments/:id', async (req, res) => {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        patient: true,
        consultation: true
      }
    });
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new appointment
app.post('/appointments', async (req, res) => {
  try {
    const appointment = await prisma.appointment.create({
      data: req.body,
      include: {
        patient: true
      }
    });
    res.status(201).json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update appointment
app.put('/appointments/:id', async (req, res) => {
  try {
    const appointment = await prisma.appointment.update({
      where: { id: Number(req.params.id) },
      data: req.body,
      include: {
        patient: true
      }
    });
    res.json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update appointment status
app.patch('/appointments/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await prisma.appointment.update({
      where: { id: Number(req.params.id) },
      data: { status }
    });
    res.json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete appointment
app.delete('/appointments/:id', async (req, res) => {
  try {
    await prisma.appointment.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get appointments by date range
app.get('/appointments/range/:start/:end', async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      where: {
        date_time: {
          gte: new Date(req.params.start),
          lte: new Date(req.params.end)
        }
      },
      include: {
        patient: true
      },
      orderBy: {
        date_time: 'asc'
      }
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CONSULTATIONS ENDPOINTS ====================

// Get all consultations
app.get('/consultations', async (req, res) => {
  try {
    const consultations = await prisma.consultation.findMany({
      include: {
        patient: true,
        appointment: true,
        billing: true
      },
      orderBy: {
        date_consultation: 'desc'
      }
    });
    res.json(consultations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get consultation by ID
app.get('/consultations/:id', async (req, res) => {
  try {
    const consultation = await prisma.consultation.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        patient: true,
        appointment: true,
        billing: true
      }
    });
    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }
    res.json(consultation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new consultation
app.post('/consultations', async (req, res) => {
  try {
    const consultation = await prisma.consultation.create({
      data: req.body,
      include: {
        patient: true
      }
    });
    res.status(201).json(consultation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update consultation
app.put('/consultations/:id', async (req, res) => {
  try {
    const consultation = await prisma.consultation.update({
      where: { id: Number(req.params.id) },
      data: req.body,
      include: {
        patient: true
      }
    });
    res.json(consultation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update consultation status
app.patch('/consultations/:id/status', async (req, res) => {
  try {
    const { statut } = req.body;
    const consultation = await prisma.consultation.update({
      where: { id: Number(req.params.id) },
      data: { statut }
    });
    res.json(consultation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete consultation
app.delete('/consultations/:id', async (req, res) => {
  try {
    await prisma.consultation.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Consultation deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== BILLINGS ENDPOINTS ====================

// Get all billings
app.get('/billings', async (req, res) => {
  try {
    const billings = await prisma.billing.findMany({
      include: {
        patient: true,
        consultation: true
      },
      orderBy: {
        billing_date: 'desc'
      }
    });
    res.json(billings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get billing by ID
app.get('/billings/:id', async (req, res) => {
  try {
    const billing = await prisma.billing.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        patient: true,
        consultation: true
      }
    });
    if (!billing) {
      return res.status(404).json({ error: 'Billing not found' });
    }
    res.json(billing);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new billing
app.post('/billings', async (req, res) => {
  try {
    const billing = await prisma.billing.create({
      data: req.body,
      include: {
        patient: true,
        consultation: true
      }
    });
    
    // Auto-update payment status based on amount
    if (billing.amount_paid >= billing.total_amount) {
      billing.payment_status = 'PAID';
    } else if (billing.amount_paid > 0) {
      billing.payment_status = 'PARTIAL';
    }
    
    res.status(201).json(billing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update billing
app.put('/billings/:id', async (req, res) => {
  try {
    const billing = await prisma.billing.update({
      where: { id: Number(req.params.id) },
      data: req.body,
      include: {
        patient: true
      }
    });
    res.json(billing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Make a payment (update amount paid)
app.patch('/billings/:id/pay', async (req, res) => {
  try {
    const { amount } = req.body;
    const currentBilling = await prisma.billing.findUnique({
      where: { id: Number(req.params.id) }
    });
    
    if (!currentBilling) {
      return res.status(404).json({ error: 'Billing not found' });
    }
    
    const newAmountPaid = currentBilling.amount_paid + amount;
    let paymentStatus = 'UNPAID';
    
    if (newAmountPaid >= currentBilling.total_amount) {
      paymentStatus = 'PAID';
    } else if (newAmountPaid > 0) {
      paymentStatus = 'PARTIAL';
    }
    
    const billing = await prisma.billing.update({
      where: { id: Number(req.params.id) },
      data: {
        amount_paid: newAmountPaid,
        payment_status: paymentStatus
      }
    });
    
    res.json(billing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete billing
app.delete('/billings/:id', async (req, res) => {
  try {
    await prisma.billing.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Billing deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get unpaid billings
app.get('/billings/unpaid/all', async (req, res) => {
  try {
    const unpaidBillings = await prisma.billing.findMany({
      where: {
        payment_status: {
          in: ['UNPAID', 'PARTIAL']
        }
      },
      include: {
        patient: true,
        consultation: true
      },
      orderBy: {
        billing_date: 'asc'
      }
    });
    res.json(unpaidBillings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DASHBOARD / STATS ENDPOINTS ====================

// Get dashboard statistics
app.get('/dashboard/stats', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [
      totalPatients,
      todayAppointments,
      pendingAppointments,
      totalConsultations,
      totalRevenue,
      unpaidBillings
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.appointment.count({
        where: {
          date_time: {
            gte: today,
            lt: tomorrow
          }
        }
      }),
      prisma.appointment.count({
        where: {
          status: 'PENDING'
        }
      }),
      prisma.consultation.count(),
      prisma.billing.aggregate({
        _sum: {
          amount_paid: true
        }
      }),
      prisma.billing.count({
        where: {
          payment_status: {
            in: ['UNPAID', 'PARTIAL']
          }
        }
      })
    ]);
    
    res.json({
      totalPatients,
      todayAppointments,
      pendingAppointments,
      totalConsultations,
      totalRevenue: totalRevenue._sum.amount_paid || 0,
      unpaidBillings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Medical practice management server running on http://localhost:${PORT}`);
});