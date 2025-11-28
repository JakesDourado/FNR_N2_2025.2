import { useEffect, useMemo, useState } from 'react'
import { api } from './api'
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  AppBar,
  Toolbar,
  Tabs,
  Tab,
  Snackbar,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'

type Appointment = {
  id: number
  name: string
  service: string
  collaborator: string
  date: string
  time: string
  createdAt: string
}

function App() {
  const [currentTab, setCurrentTab] = useState(0)
  const [name, setName] = useState('')
  const [service, setService] = useState('')
  const [collaborator, setCollaborator] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [items, setItems] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [filterDate, setFilterDate] = useState('')
  const [editingAppointmentId, setEditingAppointmentId] = useState<number | null>(null)
  const [showAppointmentSuccess, setShowAppointmentSuccess] = useState(false)
  const [showAppointmentDeleteSuccess, setShowAppointmentDeleteSuccess] = useState(false)

  // Cliente
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clients, setClients] = useState<{ id: number, name: string, email: string, phone: string }[]>([])
  const [editingClientId, setEditingClientId] = useState<number | null>(null)
  const [showClientDeleteSuccess, setShowClientDeleteSuccess] = useState(false)

  // Serviço
  const [serviceName, setServiceName] = useState('')
  const [serviceDesc, setServiceDesc] = useState('')
  const [services, setServices] = useState<{ id: number, name: string, description: string }[]>([])
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null)
  const [showServiceSuccess, setShowServiceSuccess] = useState(false)

  // Colaborador
  const [collabName, setCollabName] = useState('')
  const [collabRole, setCollabRole] = useState('')
  const [collabPhone, setCollabPhone] = useState('')
  const [collabEmail, setCollabEmail] = useState('')
  const [collaborators, setCollaborators] = useState<{ id: number, name: string, role: string, phone: string, email: string }[]>([])
  const [editingCollabId, setEditingCollabId] = useState<number | null>(null)

  const loadAll = async () => {
    setLoading(true)
    try {
      const res = await api.get<Appointment[]>('/appointments')
      setItems(res.data)
    } finally {
      setLoading(false)
    }
  }

  const loadClients = async () => {
    const res = await api.get('/clients')
    setClients(res.data as any)
  }

  const loadServices = async () => {
    const res = await api.get('/services')
    setServices(res.data as any)
  }

  const loadCollaborators = async () => {
    const res = await api.get('/collaborators')
    setCollaborators(res.data as any)
  }

  const loadByDate = async (d: string) => {
    setLoading(true)
    try {
      const res = await api.get<Appointment[]>(`/appointments/date/${d}`)
      setItems(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
    loadClients()
    loadServices()
    loadCollaborators()
  }, [])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingAppointmentId) {
      await api.put(`/appointments/${editingAppointmentId}`, { name, service, collaborator, date, time })
      setEditingAppointmentId(null)
    } else {
      await api.post<Appointment>('/appointments', { name, service, collaborator, date, time })
    }
    await loadAll()
    setName('')
    setService('')
    setCollaborator('')
    setDate('')
    setTime('')
    setShowAppointmentSuccess(true)
  }

  const onCancel = async (id: number) => {
    await api.delete(`/appointments/${id}`)
    await loadAll()
    setShowAppointmentDeleteSuccess(true)
  }

  const onEdit = (appointment: Appointment) => {
    setEditingAppointmentId(appointment.id)
    setName(appointment.name)
    setService(appointment.service)
    setCollaborator(appointment.collaborator || '')
    setDate(appointment.date)
    // Strip seconds from time format (13:30:00 -> 13:30)
    setTime(appointment.time.substring(0, 5))
  }

  const onFilterChange = async (d: string) => {
    setFilterDate(d)
    if (!d) {
      await loadAll()
    } else {
      await loadAll()
    }
  }

  const title = useMemo(() => {
    return filterDate ? `Agendamentos em ${filterDate}` : 'Todos os agendamentos'
  }, [filterDate])

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingClientId) {
      await api.put(`/clients/${editingClientId}`, { name: clientName, email: clientEmail, phone: clientPhone })
      setEditingClientId(null)
    } else {
      await api.post('/clients', { name: clientName, email: clientEmail, phone: clientPhone })
    }
    await loadClients()
    setClientName('')
    setClientEmail('')
    setClientPhone('')
  }

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingServiceId) {
      await api.put(`/services/${editingServiceId}`, { name: serviceName, description: serviceDesc })
      setEditingServiceId(null)
    } else {
      await api.post('/services', { name: serviceName, description: serviceDesc })
    }
    await loadServices()
    setServiceName('')
    setServiceDesc('')
    setShowServiceSuccess(true)
  }

  const handleCollaboratorSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingCollabId) {
      await api.put(`/collaborators/${editingCollabId}`, { name: collabName, role: collabRole, phone: collabPhone, email: collabEmail })
      setEditingCollabId(null)
    } else {
      await api.post('/collaborators', { name: collabName, role: collabRole, phone: collabPhone, email: collabEmail })
    }
    await loadCollaborators()
    setCollabName('')
    setCollabRole('')
    setCollabPhone('')
    setCollabEmail('')
  }

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>AppointmentApp</Typography>
          <Tabs value={currentTab} onChange={(_, v) => setCurrentTab(v)} textColor="inherit" indicatorColor="secondary">
            <Tab label="Agendamentos" />
            <Tab label="Cadastrar Cliente" />
            <Tab label="Cadastrar Serviço" />
            <Tab label="Cadastrar Colaborador" />
          </Tabs>
        </Toolbar>
      </AppBar>

      <Container className="container" sx={{ mt: 3 }}>
        {currentTab === 0 && (
          <Box>
            <Typography variant="h5">Agendamentos</Typography>

      <Box component="form" onSubmit={onSubmit} className="section">
        <Stack spacing={2}>
          <FormControl fullWidth>
            <InputLabel>Nome</InputLabel>
            <Select label="Nome" value={name} onChange={(e) => setName(e.target.value)} required>
              {clients.map((c) => (
                <MenuItem key={c.id} value={c.name}>{c.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Serviço</InputLabel>
            <Select label="Serviço" value={service} onChange={(e) => setService(e.target.value)} required>
              {services.map((s) => (
                <MenuItem key={s.id} value={s.name}>{s.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Colaborador</InputLabel>
            <Select label="Colaborador" value={collaborator} onChange={(e) => setCollaborator(e.target.value)} required>
              {collaborators.map((collab) => (
                <MenuItem key={collab.id} value={collab.name}>{collab.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField type="date" label="Data" InputLabelProps={{ shrink: true }} value={date} onChange={(e) => setDate(e.target.value)} />
          <FormControl fullWidth>
            <InputLabel>Hora</InputLabel>
            <Select label="Hora" value={time} onChange={(e) => setTime(e.target.value)} required>
              {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'].map((hora) => (
                <MenuItem key={hora} value={hora}>{hora}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button type="submit" variant="contained">{editingAppointmentId ? 'Salvar' : 'Agendar'}</Button>
        </Stack>
      </Box>

      <Box className="section">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <Typography variant="h6">{title}</Typography>
          <TextField
            type="date"
            label="Filtrar por data"
            InputLabelProps={{ shrink: true }}
            value={filterDate}
            onChange={(e) => onFilterChange(e.target.value)}
          />
        </Stack>
      </Box>

      <Box className="section">
        {loading && <Typography>Carregando...</Typography>}
        {!loading && (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nome</strong></TableCell>
                  <TableCell><strong>Serviço</strong></TableCell>
                  <TableCell><strong>Colaborador</strong></TableCell>
                  <TableCell><strong>Data</strong></TableCell>
                  <TableCell><strong>Hora</strong></TableCell>
                  <TableCell align="center"><strong>Ações</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((a, index) => (
                  <TableRow key={`${a.id}-${index}`}>
                    <TableCell>{a.name}</TableCell>
                    <TableCell>{a.service}</TableCell>
                    <TableCell>{a.collaborator}</TableCell>
                    <TableCell>{a.date}</TableCell>
                    <TableCell>{a.time ? a.time.substring(0,5) : ''}</TableCell>
                    <TableCell align="center">
                      <IconButton color="primary" size="small" onClick={() => onEdit(a)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" size="small" onClick={() => onCancel(a.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
          </Box>
        )}

        {currentTab === 1 && (
          <Box>
            <Typography variant="h5" gutterBottom>Cadastrar Cliente</Typography>
            <Box component="form" onSubmit={handleClientSubmit} className="section">
              <Stack spacing={2}>
                <TextField label="Nome Completo" value={clientName} onChange={(e) => setClientName(e.target.value)} required />
                <TextField label="Email" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} required />
                <TextField label="Telefone" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} required inputProps={{ maxLength: 11 }} />
                <Button type="submit" variant="contained">{editingClientId ? 'Salvar' : 'Cadastrar Cliente'}</Button>
              </Stack>
            </Box>

            <Box className="section">
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Nome</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell><strong>Telefone</strong></TableCell>
                      <TableCell align="center"><strong>Ações</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {clients.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>{c.name}</TableCell>
                        <TableCell>{c.email}</TableCell>
                        <TableCell>{c.phone}</TableCell>
                        <TableCell align="center">
                          <IconButton color="primary" size="small" onClick={() => {
                            setEditingClientId(c.id)
                            setClientName(c.name)
                            setClientEmail(c.email)
                            setClientPhone(c.phone)
                          }}>
                            <EditIcon />
                          </IconButton>
                          <IconButton color="error" size="small" onClick={async () => {
                            await api.delete(`/clients/${c.id}`)
                            await loadClients()
                            setShowClientDeleteSuccess(true)
                          }}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        )}

        {currentTab === 2 && (
          <Box>
            <Typography variant="h5" gutterBottom>Cadastrar Serviço</Typography>
            <Box component="form" onSubmit={handleServiceSubmit} className="section">
              <Stack spacing={2}>
                <TextField label="Nome do Serviço" value={serviceName} onChange={(e) => setServiceName(e.target.value)} required />
                <TextField label="Descrição" multiline minRows={3} value={serviceDesc} onChange={(e) => setServiceDesc(e.target.value)} required />
                <Button type="submit" variant="contained">{editingServiceId ? 'Salvar' : 'Cadastrar Serviço'}</Button>
              </Stack>
            </Box>

            <Box className="section">
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Nome</strong></TableCell>
                      <TableCell><strong>Descrição</strong></TableCell>
                      <TableCell align="center"><strong>Ações</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {services.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{s.name}</TableCell>
                        <TableCell>{s.description}</TableCell>
                        <TableCell align="center">
                          <IconButton color="primary" size="small" onClick={() => {
                            setEditingServiceId(s.id)
                            setServiceName(s.name)
                            setServiceDesc(s.description)
                          }}>
                            <EditIcon />
                          </IconButton>
                          <IconButton color="error" size="small" onClick={async () => {
                            await api.delete(`/services/${s.id}`)
                            await loadServices()
                          }}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        )}

        {currentTab === 3 && (
          <Box>
            <Typography variant="h5" gutterBottom>Cadastrar Colaborador</Typography>
            <Box component="form" onSubmit={handleCollaboratorSubmit} className="section">
              <Stack spacing={2}>
                <TextField label="Nome do Colaborador" value={collabName} onChange={(e) => setCollabName(e.target.value)} required />
                <TextField label="Função" value={collabRole} onChange={(e) => setCollabRole(e.target.value)} required />
                <TextField 
                  label="Telefone" 
                  value={collabPhone} 
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    setCollabPhone(value)
                  }} 
                  required 
                  inputProps={{ maxLength: 11 }} 
                />
                <TextField label="Email" value={collabEmail} onChange={(e) => setCollabEmail(e.target.value)} required />
                <Button type="submit" variant="contained">{editingCollabId ? 'Salvar' : 'Cadastrar Colaborador'}</Button>
              </Stack>
            </Box>

            <Box className="section">
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Nome</strong></TableCell>
                      <TableCell><strong>Função</strong></TableCell>
                      <TableCell><strong>Telefone</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell align="center"><strong>Ações</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {collaborators.map((collab) => (
                      <TableRow key={collab.id}>
                        <TableCell>{collab.name}</TableCell>
                        <TableCell>{collab.role}</TableCell>
                        <TableCell>{collab.phone}</TableCell>
                        <TableCell>{collab.email}</TableCell>
                        <TableCell align="center">
                          <IconButton color="primary" size="small" onClick={() => {
                            setEditingCollabId(collab.id)
                            setCollabName(collab.name)
                            setCollabRole(collab.role)
                            setCollabPhone(collab.phone)
                            setCollabEmail(collab.email)
                          }}>
                            <EditIcon />
                          </IconButton>
                          <IconButton color="error" size="small" onClick={async () => {
                            await api.delete(`/collaborators/${collab.id}`)
                            await loadCollaborators()
                          }}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        )}
      </Container>

      <Snackbar 
        open={showClientDeleteSuccess} 
        autoHideDuration={3000} 
        onClose={() => setShowClientDeleteSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setShowClientDeleteSuccess(false)} severity="success" sx={{ width: '100%' }}>
          Cliente deletado com sucesso!
        </Alert>
      </Snackbar>

      <Snackbar 
        open={showServiceSuccess} 
        autoHideDuration={3000} 
        onClose={() => setShowServiceSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setShowServiceSuccess(false)} severity="success" sx={{ width: '100%' }}>
          Serviço salvo com sucesso!
        </Alert>
      </Snackbar>

      <Snackbar 
        open={showAppointmentSuccess} 
        autoHideDuration={3000} 
        onClose={() => setShowAppointmentSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setShowAppointmentSuccess(false)} severity="success" sx={{ width: '100%' }}>
          Agendamento realizado com sucesso!
        </Alert>
      </Snackbar>

      <Snackbar 
        open={showAppointmentDeleteSuccess} 
        autoHideDuration={3000} 
        onClose={() => setShowAppointmentDeleteSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setShowAppointmentDeleteSuccess(false)} severity="success" sx={{ width: '100%' }}>
          Agendamento deletado com sucesso!
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default App
