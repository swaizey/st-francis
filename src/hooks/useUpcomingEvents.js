import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'

function useUpcomingEvents() {
  const [state, setState] = useState({ events: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/events')
      .then((result) => {
        if (!Array.isArray(result.events)) throw new Error('The server returned an invalid events list.')
        if (active) setState({ events: result.events, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) setState({ events: [], loading: false, error: error.message })
      })
    return () => {
      active = false
    }
  }, [])

  return state
}

export default useUpcomingEvents
