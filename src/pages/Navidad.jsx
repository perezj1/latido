import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import structure from './navidad/estructura.html?raw'
import { mountChristmas } from './navidad/experiencia.js'
import './Navidad.css'

export default function Navidad() {
  const rootRef = useRef(null)
  const experienceRef = useRef(null)
  const navigate = useNavigate()
  const navigateRef = useRef(navigate)
  navigateRef.current = navigate
  const { search } = useLocation()

  useEffect(() => {
    const root = rootRef.current
    // This is the supplied static artwork and markup, never user-authored HTML.
    // Reset before each mount so development remounts cannot duplicate the SVGs.
    root.innerHTML = structure
    const experience = mountChristmas(root, url => navigateRef.current(url, {replace:true}))
    experienceRef.current = experience
    return () => {
      experience.destroy()
      experienceRef.current = null
    }
  }, [])

  useEffect(() => { experienceRef.current?.syncLocation() }, [search])

  return <div ref={rootRef} className="xmas-page" dangerouslySetInnerHTML={{__html:structure}} />
}
