import Alert from '@mui/material/Alert'

const Notification = ({ notification }) => {
  if (!notification) {
    return null
  }

  return (
    <Alert
      severity={notification.type === 'error' ? 'error' : 'success'}
      style={{ marginTop: 10, marginBottom: 10 }}
    >
      {notification.message}
    </Alert>
  )
}

export default Notification
