import logoImage from '../assets/logo.png'
import './ParishLogo.css'

const ParishLogo = ({ className = '' }) => (
  <img
    className={`parish-logo ${className}`.trim()}
    src={logoImage}
    alt="St Francis of Asisi Parish logo"
  />
)

export default ParishLogo
