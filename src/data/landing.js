import hamzaRafiqueImage from '../assets/landing/hamza-rafique.webp'
import logoImage from '../assets/landing/logo.png'
import muzammilRafiqueImage from '../assets/landing/muzammil-rafique.webp'
import rafiqueKhiljiImage from '../assets/landing/rafique-khilji.webp'

export const landingLogo = logoImage
export const navigation = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About us', href: '#about', id: 'about' },
  { label: 'Services', href: '#capabilities', id: 'capabilities' },
  { label: 'Projects', href: '/projects', id: 'projects' },
  { label: 'Leadership', href: '#leadership', id: 'leadership' },
  { label: 'Contact', href: '#contact', id: 'contact' },
]

export const services = [
  {
    title: 'Fabrication',
    description: 'Heavy plate, vessel, tank and pipework fabrication for mechanical engineering requirements.',
  },
  {
    title: 'Equipment erection & dismantling',
    description: 'Mechanical installation and dismantling for mixers, vessels, tanks, cooling towers and boilers.',
  },
  {
    title: 'Structural steel',
    description: 'Structural fabrication and installation coordinated with the requirements of each project.',
  },
  {
    title: 'Welding & machining',
    description: 'Coded qualified welding, alongside turning, milling, shaping and drilling work.',
  },
  {
    title: 'Maintenance & plant services',
    description: 'Plant installation and shutdown work, hydraulic and pneumatic maintenance, and compressor and air-system overhauls.',
  },
  {
    title: 'Cladding, insulation & lifting',
    description: 'Sheet cladding and insulation installation, with crane and forklift services for project requirements.',
  },
]

export const projectReferences = [
  {
    year: '2017',
    title: 'SLES Storage Tank Installation',
    category: 'Tank & equipment installation',
    client: 'HPC Unilever',
    location: 'Rahim Yar Khan, Pakistan',
    scope: 'Installed 5-ton SLES tanks with access stairs, stainless-steel piping and pumps.',
    scopeItems: ['5-ton SLES tanks', 'Access stairs', 'Stainless-steel piping', 'Pumps'],
  },
  {
    year: '2017',
    title: 'Tank Insulation and Cladding',
    category: 'Insulation & cladding',
    client: 'HPC Unilever',
    location: 'Rahim Yar Khan, Pakistan',
    scope: 'Installed Rockwool insulation and GI sheet cladding on a 200-ton tank.',
    scopeItems: ['GI sheet cladding', 'Rockwool insulation', '200-ton tank'],
  },
  {
    year: '2016',
    title: 'Compressed-Air Line Works at PW Plant',
    category: 'Compressed-air piping',
    client: 'HPC Unilever',
    location: 'Rahim Yar Khan, Pakistan',
    scope: 'Completed compressed-air piping works, including removal and relocation of the existing line and air vessel.',
    scopeItems: ['Compressed-air piping', 'Existing line removal', 'Air vessel relocation'],
  },
  {
    year: '2012',
    title: 'Juice Plant Equipment Installation',
    category: 'Plant equipment installation',
    client: 'Coca-Cola Beverages Ltd.',
    location: 'Rahim Yar Khan, Pakistan',
    scope: 'Supported juice plant installation, including equipment loading and unloading.',
    scopeItems: ['Plant equipment installation', 'Equipment loading', 'Equipment unloading'],
  },
]

export const leadership = [
  {
    name: 'Rafique Khilji',
    role: 'Chief Executive Officer',
    image: rafiqueKhiljiImage,
    alt: 'Rafique Khilji, Chief Executive Officer',
    width: 868,
    height: 1000,
  },
  {
    name: 'Muzammil Rafique',
    role: 'Managing Director',
    image: muzammilRafiqueImage,
    alt: 'Muzammil Rafique, Managing Director',
    width: 1000,
    height: 754,
  },
  {
    name: 'Hamza Rafique',
    role: 'Cost Estimation and Project Planning Engineer',
    image: hamzaRafiqueImage,
    alt: 'Hamza Rafique, Cost Estimation and Project Planning Engineer',
    width: 1000,
    height: 1000,
  },
]
