const projectAssetFiles = import.meta.glob('../assets/Projects/**/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' })

function buildImages(folder, imageDetails) {
  return imageDetails.map(({ file, ...details }) => {
    const src = projectAssetFiles[`../assets/Projects/${folder}/${file}`]
    if (!src) console.warn(`Project image not found: ${folder}/${file}`)
    return src ? { src, ...details, width: details.width || 1600, height: details.height || 1200 } : null
  }).filter(Boolean)
}

const projects = [
  {
    id: 'ahu-platform-001',
    slug: 'ahu-platform-supply-and-installation',
    title: 'AHU Platform Supply and Installation',
    category: 'Fabrication & Installation',
    coverPosition: 'center 54%',
    images: buildImages('AHU platform Supply and installation', [
      { file: 'WhatsApp Image 2026-12-08 at 11.33.34 PM (1).jpeg', alt: 'AHU equipment being lifted beside a raised steel platform with stair and guardrails', caption: 'Lifting and equipment placement at the platform.', width: 1598, height: 898 },
      { file: 'WhatsApp Image 2026-12-08 at 11.33.34 PM.jpeg', alt: 'Wide view of the steel platform structure and air handling equipment at an industrial facility', caption: 'Overview of the platform structure and AHU equipment.' },
      { file: 'WhatsApp Image 2026-12-08 at 11.33.33 PM.jpeg', alt: 'Closer view beneath the raised steel platform, showing structural framing and access work', caption: 'Closer view of the installed platform framing.' },
    ]),
    coverImage: null,
    description: 'RAFIQUE Fabrication Engineering Works supplied and installed an elevated steel platform for an air handling unit (AHU), including the supporting frame, access stair and perimeter guardrails.\n\nThe photographs show the completed steelwork and the AHU being lifted into position, documenting both the platform installation and equipment placement.',
    scope: ['Structural steel AHU platform', 'Access stair and guardrails', 'AHU lifting and placement'],
    featured: true,
    order: 1,
  },
  {
    id: 'ahu-hsd-rigging-002',
    slug: 'ahu-and-hsd-tank-rigging',
    title: 'AHU and HSD Tank Rigging',
    category: 'Rigging & Equipment Installation',
    coverPosition: 'center 54%',
    images: buildImages('AHU and HSD Tank Rigging', [
      { file: '1.jpeg', alt: 'Crane lifting a vertical HSD tank at an industrial facility', caption: 'Overview of the HSD tank rigging operation.', width: 1086, height: 1448 },
      { file: '2.jpeg', alt: 'Large air handling unit suspended from a crane during lifting at an industrial site', caption: 'AHU equipment suspended during a crane lift.', width: 1086, height: 1448 },
      { file: '3.jpeg', alt: 'Closer view of an air handling unit suspended by lifting straps while site personnel monitor the lift', caption: 'Closer view of the AHU and lifting gear.', width: 1086, height: 1448 },
    ]),
    coverImage: null,
    description: 'RAFIQUE Fabrication Engineering Works carried out crane-assisted rigging for AHU equipment and an HSD tank at an industrial site. The work involved lifting and handling both items into position.\n\nThe photographs document the vertical tank lift and the AHU suspended on lifting gear, with the cranes and site work area visible during the operations.',
    scope: ['HSD tank rigging and positioning', 'AHU lifting operations', 'Crane and lifting gear support'],
    featured: true,
    order: 2,
  },
  {
    id: 'sles-tank-rigging-piping-003',
    slug: 'sles-tank-rigging-piping-insulation-cladding',
    title: 'SLES Tank Rigging, Piping, Insulation & Cladding',
    category: 'Rigging, Piping & Insulation',
    coverPosition: 'center 54%',
    images: buildImages('SLES TANK Rigging Piping and Insulation and Cladding Job', [
      { file: 'WhatsApp Image 2026-12-09 at 3.14.19 AM (1).jpeg', alt: 'Crane and industrial tank equipment at the SLES work site', caption: 'Crane-assisted work around the SLES tank installation.', width: 1086, height: 1448 },
      { file: 'WhatsApp Image 2026-12-09 at 3.14.19 AM (2).jpeg', alt: 'Scaffolding and access platforms around the SLES tank and pipework', caption: 'Scaffold access around the tank and connected pipework.', width: 1086, height: 1448 },
      { file: 'WhatsApp Image 2026-12-09 at 3.14.19 AM.jpeg', alt: 'Crane lifting a tank at the SLES facility during an evening operation', caption: 'Evening tank lift at the SLES facility.', width: 1086, height: 1448 },
    ]),
    coverImage: null,
    description: 'RAFIQUE Fabrication Engineering Works completed work for the SLES tank project, covering tank rigging, piping, insulation and cladding.\n\nThe photographs show crane-assisted tank handling and scaffold access around the tank and connected pipework, documenting the site conditions during the work.',
    scope: ['SLES tank rigging', 'Piping work', 'Insulation and cladding'],
    featured: true,
    order: 3,
  },
  {
    id: 'pallet-stopper-hangers-004',
    slug: 'pallet-stopper-hanger-1-2-4',
    title: 'Pallet Stopper Installation for Hangers 1, 2 & 4',
    category: 'Warehouse Safety Installation',
    coverPosition: 'center 54%',
    images: buildImages('Pallet Stopper for Hanger 1,2 and 4', [
      { file: 'WhatsApp Image 2026-12-09 at 3.11.22 AM (1).jpeg', alt: 'Warehouse pallet racking and aisle at Hanger 1, 2 and 4 project site', caption: 'Warehouse racking in the pallet stopper work area.', width: 1086, height: 1448 },
      { file: 'WhatsApp Image 2026-12-09 at 3.11.22 AM.jpeg', alt: 'Warehouse aisle between high pallet racks at the project site', caption: 'Aisle view of the warehouse racking.', width: 1086, height: 1448 },
    ]),
    coverImage: null,
    description: 'RAFIQUE Fabrication Engineering Works installed pallet stoppers for Hangers 1, 2 and 4 in a warehouse racking environment.\n\nThe photographs show the storage aisles and racking around the designated work areas, providing context for the pallet stopper installation.',
    scope: ['Pallet stopper installation', 'Hangers 1, 2 and 4'],
    featured: true,
    order: 4,
  },
  {
    id: 'project-raftar-005',
    slug: 'project-raftar',
    title: 'Project Raftar',
    category: 'Industrial Project Works',
    coverPosition: 'center 54%',
    images: buildImages('Project Raftar', [
      { file: 'WhatsApp Image 2026-12-09 at 3.13.40 AM (1).jpeg', alt: 'Industrial project site with a large facility and active construction area', caption: 'Daytime view of the Project Raftar site.', width: 1448, height: 1086 },
      { file: 'WhatsApp Image 2026-12-09 at 3.13.40 AM.jpeg', alt: 'Night work on industrial pipework with site crew and equipment', caption: 'Pipework activity during a night shift.', width: 1600, height: 888 },
      { file: 'WhatsApp Image 2026-12-09 at 3.13.41 AM.jpeg', alt: 'Industrial tank and pipework with scaffold access at the Project Raftar facility', caption: 'Tank and pipework area with scaffold access.', width: 1448, height: 1086 },
    ]),
    coverImage: null,
    description: 'RAFIQUE Fabrication Engineering Works carried out industrial site work for Project Raftar. The photographs show the wider facility and activity across its process areas.\n\nThe project record includes a crew working on large pipework during a night shift, along with tank and pipework areas where scaffold access is in place.',
    scope: ['Industrial site work', 'Process-area pipework', 'Tank-area access and work'],
    featured: true,
    order: 5,
  },
]

for (const project of projects) project.coverImage = project.images[0] || null

const seenIds = new Set()
const seenSlugs = new Set()
for (const project of projects) {
  if (!project.images.length) console.warn(`Project "${project.title}" has no images.`)
  if (!project.description.trim()) console.warn(`Project "${project.title}" has an empty description.`)
  if (seenIds.has(project.id)) console.warn(`Duplicate project id: ${project.id}`)
  if (seenSlugs.has(project.slug)) console.warn(`Duplicate project slug: ${project.slug}`)
  seenIds.add(project.id)
  seenSlugs.add(project.slug)
}

export { projects }
