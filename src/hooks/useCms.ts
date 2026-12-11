import { useContext } from 'react'
import { CmsContext } from '../context/CmsContext'

export function useCms() {
  return useContext(CmsContext)
}
