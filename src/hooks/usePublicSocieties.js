import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'

function isSociety(value) {
  return value
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.category === 'string'
}

function usePublicSocieties() {
  const [state, setState] = useState({ societies: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    const loadSocieties = async () => {
      const societies = []
      while (true) {
        const result = await apiRequest(`/api/v1/societies?limit=100&offset=${societies.length}`)
        if (
          !Array.isArray(result.societies)
          || !Number.isSafeInteger(result.total)
          || result.total < 0
          || result.societies.some((society) => !isSociety(society))
        ) {
          throw new Error('The server returned an invalid society list.')
        }
        societies.push(...result.societies)
        if (result.societies.length === 0 && societies.length < result.total) {
          throw new Error('The server returned an incomplete society list.')
        }
        if (societies.length >= result.total) return societies
      }
    }

    loadSocieties()
      .then((societies) => {
        if (active) setState({ societies, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) setState({ societies: [], loading: false, error: error.message })
      })
    return () => {
      active = false
    }
  }, [])

  return state
}

export default usePublicSocieties
