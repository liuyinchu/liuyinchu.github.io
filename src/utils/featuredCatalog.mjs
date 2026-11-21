export function projectCategory(project) {
  return project.category?.trim() || '其他'
}

const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase().trim()

export function filterFeaturedProjects(projects, query = '', category = '') {
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  return projects.filter(project => {
    if (category && projectCategory(project) !== category) return false
    if (!terms.length) return true
    const searchable = normalize([project.name, project.id, project.description, projectCategory(project), ...(project.tags || [])].join(' '))
    return terms.every(term => searchable.includes(term))
  })
}
