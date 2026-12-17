import baptismImage from './assets/baptism.png'
import marriageImage from './assets/marriage.png'
import chaliceImage from './assets/massschedue.png'
import confessionImage from './assets/reconciliation.png'
import doveImage from './assets/sacrament.png'

export const massScheduleIconOptions = [
  { value: 'sun', label: 'Sun' },
  { value: 'calendar', label: 'Calendar' },
  { value: 'cross', label: 'Cross' },
  { value: 'star', label: 'Star' },
  { value: 'marriage', label: 'Marriage' },
  { value: 'baptism', label: 'Baptism' },
  { value: 'chalice', label: 'Chalice' },
  { value: 'confession', label: 'Confession' },
  { value: 'dove', label: 'Dove' },
]

export const massScheduleIconImages = {
  marriage: marriageImage,
  baptism: baptismImage,
  chalice: chaliceImage,
  confession: confessionImage,
  dove: doveImage,
}
