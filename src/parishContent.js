import activitiesImage from './assets/bg-activities.png'
import officeImage from './assets/bg-officehur.png'
import bishopImage from './assets/bishop.png'
import churchImage from './assets/church.png'
import choirImage from './assets/Festive Choir Singing in Church.png'
import missalImage from './assets/missal.png'
import prayerImage from './assets/pof.png'
import priestImage from './assets/priest.png'

export const societies = [
  {
    id: 'mens-society',
    name: 'Men’s Society',
    category: 'Men',
    tagline: 'United in faith and service',
    description: 'A community of men growing in faith, supporting parish life and serving the wider community.',
    meeting: 'Meetings are held at the Parish Hall. Contact the Parish Office for the next gathering.',
    image: priestImage,
    symbol: 'cross',
  },
  {
    id: 'womens-society',
    name: 'Women’s Society',
    category: 'Women',
    tagline: 'Faith, love and service',
    description: 'Women of the parish come together in faith, fellowship and service to the Church and community.',
    meeting: 'Contact the Parish Office for meeting dates and group activities.',
    image: bishopImage,
    symbol: 'women',
  },
  {
    id: 'youth-society',
    name: 'Youth Society',
    category: 'Youth',
    tagline: 'Growing in Christ',
    description: 'A welcoming community where young people grow in faith, friendship and service.',
    meeting: 'Contact the Parish Office for youth meeting and activity times.',
    image: choirImage,
    symbol: 'people',
  },
  {
    id: 'childrens-society',
    name: 'Children’s Society',
    category: 'Youth',
    tagline: 'Building a faith-filled future',
    description: 'Children learn, pray and build friendships as part of the parish family.',
    meeting: 'Ask the Parish Office about age groups and upcoming activities.',
    image: activitiesImage,
    symbol: 'children',
  },
  {
    id: 'senior-citizens-society',
    name: 'Senior Citizens’ Society',
    category: 'Others',
    tagline: 'In faith, we remain strong',
    description: 'A caring community for senior parishioners to share faith, fellowship and wisdom.',
    meeting: 'Contact the Parish Office for the next gathering.',
    image: officeImage,
    symbol: 'people',
  },
  {
    id: 'prayer-group',
    name: 'Prayer Group',
    category: 'Others',
    tagline: 'Pray, believe, receive',
    description: 'Join fellow parishioners for prayer and encouragement in a supportive community.',
    meeting: 'Contact the Parish Office for prayer meeting details.',
    image: prayerImage,
    symbol: 'prayer',
  },
]

export const galleryEvents = [
  {
    id: 'christmas-mass',
    title: 'Christmas Mass',
    description: 'A blessed Christmas celebration at St Francis of Asisi Parish.',
    month: 'Dec',
    day: '25',
    dateTime: '2026-12-25',
    category: 'Masses',
    image: choirImage,
  },
  {
    id: 'parish-feast-day',
    title: 'Parish Feast Day',
    description: 'Celebrating our Patron Saint.',
    month: 'Nov',
    day: '30',
    dateTime: '2026-11-30',
    category: 'Feasts',
    image: bishopImage,
  },
  {
    id: 'choir-rehearsal',
    title: 'Choir Rehearsal',
    description: 'Preparing for the Sunday Mass.',
    month: 'Oct',
    day: '12',
    dateTime: '2026-10-12',
    category: 'Societies',
    image: choirImage,
  },
  {
    id: 'cyon-retreat',
    title: 'CYON Retreat',
    description: 'Renewing our faith together.',
    month: 'Sep',
    day: '21',
    dateTime: '2026-09-21',
    category: 'Societies',
    image: activitiesImage,
  },
  {
    id: 'charity-outreach',
    title: 'Charity Outreach',
    description: 'Sharing love in our community.',
    month: 'Aug',
    day: '15',
    dateTime: '2026-08-15',
    category: 'Parish Activities',
    image: officeImage,
  },
  {
    id: 'parish-family-day',
    title: 'Parish Family Day',
    description: 'One Parish, One Family.',
    month: 'Jul',
    day: '27',
    dateTime: '2026-07-27',
    category: 'Parish Activities',
    image: churchImage,
  },
  {
    id: 'corpus-christi-celebration',
    title: 'Corpus Christi Celebration',
    description: 'A joyful celebration of the Eucharist.',
    month: 'Jun',
    day: '14',
    dateTime: '2026-06-14',
    category: 'Masses',
    image: missalImage,
  },
  {
    id: 'youth-fellowship',
    title: 'Youth Fellowship',
    description: 'An afternoon of prayer, music and fellowship.',
    month: 'May',
    day: '18',
    dateTime: '2026-05-18',
    category: 'Societies',
    image: activitiesImage,
  },
  {
    id: 'community-service-day',
    title: 'Community Service Day',
    description: 'Parishioners came together to serve our neighbors.',
    month: 'Apr',
    day: '02',
    dateTime: '2026-04-02',
    category: 'Parish Activities',
    image: officeImage,
  },
]

export const announcements = [
  {
    id: 'sunday-mass-schedule-update',
    title: 'Sunday Mass Schedule Update',
    category: 'Parish Notices',
    date: 'Dec 7, 2026',
    dateTime: '2026-12-07',
    description: 'Dear Parishioners, the Sunday Mass schedule remains 7:00 AM, 9:00 AM and 11:00 AM.',
    image: churchImage,
  },
  {
    id: 'parish-feast-day-celebration',
    title: 'Parish Feast Day Celebration',
    category: 'Events',
    date: 'Dec 5, 2026',
    dateTime: '2026-12-05',
    description: 'Join us for our Parish Feast Day on Sunday, Dec. 21, 2026 at the Parish Hall.',
    image: missalImage,
  },
  {
    id: 'choir-rehearsal-this-friday',
    title: 'Choir Rehearsal This Friday',
    category: 'Society News',
    date: 'Dec 3, 2026',
    dateTime: '2026-12-03',
    description: 'All choir members are reminded of the rehearsal this Friday at 6:00 PM in the church.',
    image: choirImage,
  },
]

const collections = {
  society: societies,
  gallery: galleryEvents,
  announcement: announcements,
}

export const getContentById = (type, id) => (
  collections[type]?.find((item) => item.id === id) ?? null
)
