// Each row represents one unique document in the fully judged example corpus.
export const documents = [
  ['P17 decline record',3],
  ['Limit rule R4',2],
  ['Daily cap guide',1],
  ['Branch directory',0],
  ['Mortgage rates',0],
  ['Limit reset notice',1]
];

export function retrievalScores(rows,k) {
  const grades = rows.map(([,grade])=>grade);
  const gains = list => list.slice(0,k).map((grade,i)=>(2**grade-1)/Math.log2(i+2));
  const sum = list => list.reduce((a,b)=>a+b,0);
  const points = gains(grades);
  const ideal = sum(gains([...grades].sort((a,b)=>b-a)));
  const dcg = sum(points);
  const relevant = grades.filter(Boolean).length;
  const hits = grades.slice(0,k).filter(Boolean).length;
  return {points,dcg,ideal,hits,relevant,precision:hits/k,recall:relevant?hits/relevant:null,ndcg:ideal?dcg/ideal:null};
}
