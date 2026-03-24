export function calculateMatchPercentage(studentSkills, jobSkills) {
  if (!jobSkills?.length) return { percentage: 100, matchedSkills: [], missingSkills: [] }
  if (!studentSkills?.length) return { percentage: 0, matchedSkills: [], missingSkills: jobSkills }
  const ns = studentSkills.map(s => s.toLowerCase().trim())
  const nj = jobSkills.map(s => s.toLowerCase().trim())
  const matchedSkills = [], missingSkills = []
  nj.forEach(js => {
    ns.some(ss => ss === js || ss.includes(js) || js.includes(ss))
      ? matchedSkills.push(js) : missingSkills.push(js)
  })
  return { percentage: Math.round((matchedSkills.length / nj.length) * 100), matchedSkills, missingSkills }
}
