'use client'

import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useVSLStore } from '@/store/vslStore'
import { apiClient } from '@/lib/api/client'
import VSLPlayer from '@/components/vsl/VSLPlayer'

export default function VSLPage() {
  const params = useParams()
  const sessionId = params.sessionId as string
  const { userData, astrologyData, setUserData, setAstrologyData } = useVSLStore()

  useEffect(() => {
    const fetchSessionData = async () => {
      try {
        const sessionResponse = await apiClient.get<{
          success: boolean
          data: {
            userData: any
            astrologyData: any
          }
        }>(`/api/session/${sessionId}`)

        if (sessionResponse.success && sessionResponse.data) {
          if (sessionResponse.data.userData) {
            setUserData(sessionResponse.data.userData)
          }
          if (sessionResponse.data.astrologyData) {
            setAstrologyData(sessionResponse.data.astrologyData)
          }
        }
      } catch (error) {
        console.error('Failed to fetch session data:', error)
      }
    }

    if (sessionId && (!userData || !astrologyData)) {
      fetchSessionData()
    }
  }, [sessionId, userData, astrologyData, setUserData, setAstrologyData])

  return <VSLPlayer sessionId={sessionId} />
}
