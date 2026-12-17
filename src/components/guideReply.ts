type Row = [string,string,string];
const fallback: Row = ["", "I couldn't verify that on TECRA. Try a course code, faculty name or club name, or ask the department.", "/contact"];
function words(s:string) {
  return s.toLowerCase().replace(/head (?:of )?(?:the )?(?:it )?department|h\.?o\.?d\b/g,"hod")
    .replace(/b\.tech/g,"btech").replace(/e-mail/g,"email").replace(/(\d)(st|nd|rd|th)\b/g,"$1")
    .replace(/\bsem\b/g,"semester").replace(/\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth)\b/g,
      w=>String("first second third fourth fifth sixth seventh eighth".split(" ").indexOf(w)+1))
    .replace(/\b(?:who|what|where|when|is|are|the|a|an|me|tell|give|please|show|of|in|for|to|at|do|i|can|how|my|your|our|it|and|does|have|find|get|there|which|details|about|on)\b/g," ")
    .split(/[^a-z0-9]+/).filter(Boolean).map(w=>w.replace(/s$/,""));
}

export function reply(question:string, rows:Row[], code:string):Row {
  const nameQuery = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if ((/\btecra\b/.test(nameQuery) && /\b(mean|means|meaning|full ?form|stands? for|expand|expansion|acronym|tag ?line|motto|slogan)\b/.test(nameQuery))
      || /^(what is tecra( it)?|tecra|full ?form|tag ?line)$/.test(nameQuery)) {
    return ["", "TECRA stands for Technology, Excellence, Creativity, Research and Advancement.\n\nIt means empowering students through technological excellence, creativity, research and continuous advancement.\n\nOur tagline is “Innovate. Inspire. Transform.”", "/about"];
  }
  if (/^(hi|hello|hey|help)[!.? ]*$/i.test(question)) return ["","Hi! Ask me about the department, a semester, a club or a faculty member.",""];
  if (/\b(tnea|counselling code|college code)\b/i.test(question)) return ["", code ? "The TNEA counselling code is "+code+"." : "Please confirm the current counselling code with the department.",code?"/":"/contact"];
  const q = words(question);
  if (/^where\b/i.test(question) && /\b(college|institute|department|tecra|campus)\b/i.test(question) && !/\b(find|see|view|apply|download)\b/i.test(question)) q.push("location","address");
  if (q.length===1 && q[0]==="curriculum") q.push("syllabu");
  if (q.length===1 && q[0]==="event") q.push("schedule");
  if (!q.length) return fallback;
  const sem = question.toLowerCase().match(/(?:semester|sem)\s*([ivx]+)\b/);
  if (sem) q.push(String("0 i ii iii iv v vi vii viii".split(" ").indexOf(sem[1])));
  let best = fallback, score = 0;
  for (const row of rows) {
    const keys = words(row[0]);
    const hits = q.filter(w=>keys.includes(w));
    if (!hits.length || hits.length===1 && hits.every(w=>["department","college","tecra","list","number","time","office","semester","course","student","campu"].includes(w)) && q.length>1) continue;
    if (q.some(w=>/^\d+$/.test(w) && !keys.includes(w))) continue;
    const value = hits.length + hits.length/Math.max(1,keys.length);
    if (value>score) {score=value;best=row}
  }
  return best;
}
