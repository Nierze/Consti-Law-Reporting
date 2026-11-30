export const caseRoles = {
  petitioner: 'Petitioners',
  respondent: 'Respondents',
  justice: 'Justices',
  participant: 'Other participants',
} as const

export type CaseRole = keyof typeof caseRoles
export type CasePerson = { name: string; role: CaseRole; description: string; aliases: string[] }

function person(role: CaseRole, name: string, description: string, ...aliases: string[]): CasePerson {
  return {role, name, description, aliases: [name, ...aliases]}
}

const petitioner = (name: string, description: string, ...aliases: string[]) => person('petitioner', name, description, ...aliases)
const respondent = (name: string, description: string, ...aliases: string[]) => person('respondent', name, description, ...aliases)
const participant = (name: string, description: string, ...aliases: string[]) => person('participant', name, description, ...aliases)
const justice = (name: string, description: string, ...aliases: string[]) => person('justice', `Justice ${name}`, description, name, ...aliases)
const ponente = (name: string, ...aliases: string[]) => justice(name, 'Ponente. Wrote the Court’s main opinion.', ...aliases)
const justices = (names: string, description: string) => names.split(', ').map(name => justice(name, description))

const comelec = respondent('Commission on Elections', 'The constitutional commission that administers elections, plebiscites, initiatives, referenda, and recalls.', 'COMELEC')
const pirma = petitioner('People’s Initiative for Reform, Modernization and Action', 'The organization behind the 1997 initiative to change term limits. It challenged COMELEC’s dismissal of its petition.', 'PIRMA')
const pedrosas = respondent('Alberto and Carmen Pedrosa', 'PIRMA founders and private respondents who supported the term-limit initiative.', 'Alberto and Carmen', 'Pedrosa', 'Pedrosas')
const santiago = petitioner('Miriam Defensor Santiago', 'Senator who led the court challenge to Delfin’s constitutional initiative.', 'Santiago')

// Roles apply to a particular digest. A shared surname can belong to different people.
const peopleByCase: Record<number, CasePerson[]> = {
  1: [
    santiago,
    petitioner('Alexander Padilla', 'Co-petitioner who joined Santiago in challenging Delfin’s initiative.'),
    petitioner('Maria Isabel Ongpin', 'Co-petitioner who joined Santiago in challenging Delfin’s initiative.'),
    respondent('Jesus Delfin', 'Private respondent who asked COMELEC to start the process for an initiative lifting term limits.', 'Delfin'),
    pedrosas,
    participant('PIRMA', 'The organization co-founded by the Pedrosas to promote changes to term limits.'),
    participant('Raul Roco', 'Senator who moved before COMELEC to dismiss Delfin’s petition.', 'Roco'),
    ponente('Davide, Jr.', 'Davide'),
    ...justices('Narvasa, Regalado, Romero, Bellosillo, Kapunan, Hermosisima, Torres', 'Joined the majority in finding R.A. 6735 inadequate for constitutional initiative.'),
    ...justices('Puno, Francisco, Panganiban, Melo, Mendoza', 'Took the view that R.A. 6735 was sufficient for constitutional initiative.'),
    justice('Vitug', 'Agreed the Delfin petition should be dismissed and considered the adequacy question premature.'),
    justice('Padilla', 'Took no part because of his relationship to a co-petitioner and co-counsel.'),
  ],
  2: [
    petitioner('Raul Lambino', 'Lead petitioner who sought a shift to a unicameral parliamentary system through people’s initiative.', 'Lambino'),
    petitioner('Erico Aumentado', 'Co-petitioner who helped organize the signature drive for the constitutional initiative.', 'Aumentado'),
    ...['Mar-Len Abigail Binay', 'Sofronio Untalan, Jr.', 'Rene A.V. Saguisag'].map((name, index) =>
      petitioner(name, 'Filed the companion contempt petition, which the Court treated as opposition to the initiative.', ['Binay', 'Untalan', 'Saguisag'][index])),
    participant('Sigaw ng Bayan', 'Group that helped organize the signature drive.'),
    participant('Union of Local Authorities of the Philippines', 'Organization that helped organize the signature drive.', 'ULAP'),
    participant('Solicitor General', 'Argued in favor of allowing the constitutional initiative to proceed.'),
    ponente('Carpio'),
    justice('Panganiban', 'Chief Justice. Concurred in dismissing the petition and considered R.A. 6735 sufficient.'),
    justice('Ynares-Santiago', 'Concurred in the dismissal because the petition lacked the full text.'),
    ...justices('Sandoval-Gutierrez, Callejo', 'Voted to dismiss the initiative petition and grant the companion petition.'),
    ...justices('Austria-Martinez, Carpio-Morales', 'Joined the majority dismissing the initiative petition.'),
    justice('Azcuna', 'Voted to dismiss without prejudice to a proper initiative.'),
    justice('Puno', 'Wrote a dissent favoring remand to COMELEC to verify the signatures.'),
    ...justices('Quisumbing, Corona, Tinga, Chico-Nazario, Garcia, Velasco', 'Was among the seven dissenters who favored remand for signature verification.'),
  ],
  3: [
    petitioner('Ricardo M. Angobung', 'Mayor of Tumauini, Isabela. He challenged COMELEC’s approval of a recall petition initially signed by one voter.', 'Angobung'),
    respondent('Ma. Aurora Siccuan de Alban', 'Former mayoral candidate and the voter who filed the recall petition against Angobung.', 'De Alban'),
    ponente('Hermosisima, Jr.', 'Hermosisima'),
    ...justices('Narvasa, Padilla, Regalado, Davide, Romero, Bellosillo, Melo, Puno, Vitug, Kapunan, Mendoza, Francisco, Panganiban, Torres', 'Joined the unanimous decision setting aside the COMELEC resolution.'),
  ],
  4: [
    pirma,
    petitioner('Alberto and Carmen Pedrosa', 'PIRMA founders who joined its court challenge to the dismissal of the initiative.', 'Pedrosa', 'Pedrosas'),
    ...justices('Regalado, Davide, Romero, Bellosillo, Kapunan, Torres', 'Voted against re-examining Santiago in this case.'),
    justice('Vitug', 'Considered this case an unsuitable vehicle for re-examining Santiago.'),
    ...justices('Melo, Puno, Francisco, Hermosisima, Panganiban', 'Voted to re-examine Santiago.'),
    justice('Callejo', 'Discussed this resolution in a later opinion in Lambino.'),
  ],
  5: [
    petitioner('Alejo Mabanag', 'Senator and lead petitioner challenging Congress’s proposal of the parity-rights amendment.', 'Mabanag'),
    respondent('Jose Lopez Vito', 'Named respondent in the challenge to enforcement of the proposed amendment.', 'Lopez Vito'),
    ponente('Tuason'),
  ],
  6: [
    petitioner('Lorenzo M. Tañada', 'Senator who challenged how the Senate chose members of the Senate Electoral Tribunal.', 'Tañada'),
    respondent('Mariano J. Cuenco', 'Senator whose selection to the Senate Electoral Tribunal was challenged.', 'Cuenco'),
    ponente('Concepcion'),
  ],
  7: [
    petitioner('Ramon A. Gonzales', 'Voter and taxpayer who challenged the submission of proposed amendments at the 1967 general election.', 'Gonzales'),
    ponente('Concepcion'),
    justice('Sanchez', 'Wrote separately that the proposed amendments had not been properly submitted to the voters.'),
  ],
  8: [
    petitioner('Manuel B. Imbong', 'Lawyer and prospective convention delegate who challenged a provision of the Constitutional Convention Act.', 'Imbong'),
    petitioner('Raul M. Gonzales', 'Lawyer and prospective convention delegate who challenged the Constitutional Convention Act in the companion case.', 'Gonzales'),
    ponente('Makasiar'),
  ],
  9: [
    petitioner('Simeon G. del Rosario', 'Challenged the law calling the 1971 Constitutional Convention.', 'Del Rosario'),
    respondent('Ubaldo Carbonell', 'Named respondent in the challenge to the Constitutional Convention Act.', 'Carbonell'),
    ponente('Makasiar'),
  ],
  10: [
    petitioner('Arturo M. Tolentino', 'Challenged the 1971 Constitutional Convention’s plan for an advance plebiscite on lowering the voting age.', 'Tolentino'),
    ponente('Barredo'),
    ...justices('Concepcion, Teehankee, Villamor, Makasiar', 'Concurred in setting aside the advance plebiscite.'),
  ],
  11: [petitioner('Charito Planas', 'Lead petitioner in the consolidated challenges to the decree submitting the proposed 1973 Constitution.', 'Planas'), ponente('Concepcion')],
  12: [
    petitioner('Josue Javellana', 'Lead petitioner who challenged implementation of the 1973 Constitution after the Citizens’ Assemblies votes.', 'Javellana'),
    respondent('Executive Secretary', 'Named executive-branch respondent in the challenge to implementation of the 1973 Constitution.'),
    justice('Concepcion', 'Chief Justice who wrote the resolution and voted against dismissing the cases.'),
    ...justices('Makalintal, Castro', 'Considered the ratification question justiciable and voted to dismiss the cases.'),
    ...justices('Zaldivar, Fernando, Teehankee', 'Considered the ratification question justiciable and voted against dismissal.'),
    ...justices('Makasiar, Antonio, Esguerra', 'Considered the ratification question political and voted to dismiss the cases.'),
    justice('Barredo', 'Qualified his position on justiciability and voted to dismiss the cases.'),
  ],
  13: [
    petitioner('Pablo C. Sanidad and Pablito V. Sanidad', 'Co-petitioners who challenged presidential decrees for the 1976 referendum and plebiscite.', 'Sanidad'),
    ponente('Martin'),
    ...justices('Castro, Barredo, Makasiar, Antonio, Aquino, Concepcion Jr.', 'Voted that the President could propose amendments during the transition.'),
    ...justices('Teehankee, Muñoz Palma', 'Dissented from the decision upholding the President’s exercise of the proposing power.'),
    justice('Fernando', 'Expressed doubts about the President’s power to propose amendments.'),
  ],
  14: [petitioner('Samuel Occeña', 'Former convention delegate who challenged the Interim Batasang Pambansa’s proposed amendments.', 'Occeña', 'Occena'), ponente('Fernando'), justice('Teehankee', 'Dissented from the ruling upholding the resolutions.')],
  15: [
    petitioner('Alfredo M. de Leon', 'Elected barangay captain who challenged an order replacing him.', 'De Leon'),
    respondent('Benjamin Esguerra', 'Officer-in-charge Governor of Rizal who signed the memoranda replacing elected barangay officials.', 'Esguerra'),
    ponente('Melencio-Herrera'),
    justice('Teehankee', 'Chief Justice who concurred that ratification occurred when the people voted.'),
    justice('Sarmiento', 'Dissented, taking February 11 as the date the Constitution took effect.'),
  ],
  16: [
    petitioner('Enrique T. Garcia', 'Led the effort to use local initiative to repeal Morong’s resolution on joining the Subic Special Economic Zone.', 'Garcia'),
    ponente('Puno'),
    ...justices('Narvasa, Cruz, Regalado, Davide, Romero, Bellosillo, Melo, Quiason, Vitug, Kapunan, Mendoza', 'Concurred in annulling the COMELEC resolutions.'),
    ...justices('Feliciano, Padilla, Bidin', 'Was on leave.'),
    participant('Joaquin Bernas', 'Constitutional scholar cited for the distinction between original and delegated legislative power.', 'Bernas'),
  ],
  17: [
    petitioner('Subic Bay Metropolitan Authority', 'Government authority that challenged COMELEC’s handling of the Morong vote.', 'SBMA'),
    ponente('Panganiban'),
    ...justices('Narvasa, Padilla, Regalado, Davide, Bellosillo, Melo, Vitug, Kapunan, Francisco, Hermosisima, Torres', 'Concurred in annulling the COMELEC resolution and remanding the initiative.'),
    justice('Puno', 'Took no part.'),
    ...justices('Romero, Mendoza', 'Was on leave.'),
  ],
  18: [
    petitioner('Felipe Evardone', 'Mayor of Sulat, Eastern Samar, who challenged the rules used for his recall.', 'Evardone'),
    petitioner('Alexander R. Apelado', 'Recall proponent who challenged the nullification of the recall petition’s signing process in the companion case.', 'Apelado'),
    ponente('Padilla'),
  ],
  19: [
    petitioner('Enrique Garcia', 'Bataan governor who challenged the authority of the Preparatory Recall Assembly that sought his recall.', 'Garcia'),
    ponente('Puno'),
    ...justices('Narvasa, Cruz, Feliciano, Padilla, Bidin, Regalado, Romero, Nocon, Bellosillo', 'Concurred in upholding the statutory recall assembly mechanism.'),
    justice('Griño-Aquino', 'Was on leave.'),
    ...justices('Quiason, Vitug', 'Wrote separately on the recall assembly challenge.'),
    justice('Davide', 'Dissented on the recall assembly issue.'),
  ],
  20: [
    petitioner('Danilo Paras', 'Barangay captain who challenged the timing of the recall election for his position.', 'Paras'),
    ponente('Francisco'),
    ...justices('Narvasa, Padilla, Regalado, Romero, Bellosillo, Melo, Puno, Vitug, Kapunan, Mendoza, Hermosisima, Panganiban, Torres', 'Concurred in the Court’s resolution.'),
    justice('Davide, Jr.', 'Wrote a concurring opinion.', 'Davide'),
  ],
  21: [petitioner('Reynaldo Malonzo', 'Caloocan mayor who challenged the recall assembly proceedings against him.', 'Malonzo'), ponente('Torres, Jr.', 'Torres'), justice('Francisco', 'Concurred in the result.')],
  22: [
    petitioner('Jovito Claudio', 'Pasay mayor who argued that the recall process had begun within his first year in office.', 'Claudio'),
    petitioner('Preparatory Recall Assembly of Pasay City', 'Assembly of local officials that adopted the recall resolution and filed the companion case.', 'PRA of Pasay City', 'PRA'),
    ponente('Mendoza'),
    ...justices('Puno, De Leon, Kapunan, Panganiban, Pardo', 'Took a dissenting position on the recall timing issue.'),
    justice('Vitug', 'Reiterated a separate opinion.'),
    justice('Melo', 'Was on leave.'),
  ],
  23: [
    petitioner('Victorino Dennis Socrates', 'Puerto Princesa mayor who challenged the recall resolution against him.', 'Socrates'),
    petitioner('Vicente S. Sandoval, Jr.', 'Petitioner who separately challenged COMELEC’s handling of the recall election.', 'Sandoval'),
    petitioner('Ma. Flores P. Adovo', 'Co-petitioner who challenged Hagedorn’s eligibility to run in the recall election.', 'Adovo'),
    respondent('Edward Hagedorn', 'Former Puerto Princesa mayor whose eligibility to run in the recall election was challenged.', 'Hagedorn'),
    ponente('Carpio'),
    ...justices('Bellosillo, Panganiban, Quisumbing, Ynares-Santiago, Sandoval-Gutierrez, Carpio-Morales, Callejo', 'Concurred in the Court’s decision.'),
    ...justices('Davide, Azcuna', 'Concurred in part and dissented in part.'),
    justice('Puno', 'Wrote a concurring opinion.'),
    ...justices('Vitug, Mendoza', 'Concurred in the result.'),
    justice('Austria-Martinez', 'Was on leave.'),
    justice('Corona', 'Took no part.'),
  ],
  24: [
    petitioner('Alroben Goh', 'Filed the recall petition against Bayron and challenged COMELEC’s suspension of the proceedings.', 'Goh'),
    respondent('Lucilo Bayron', 'Puerto Princesa mayor whose recall was the subject of the petition.', 'Bayron'),
    ponente('Carpio'),
    ...justices('Brion, Perlas-Bernabe', 'Was on leave.'),
  ],
  25: [
    petitioner('Guillermo R. Sanchez', 'Butuan mayor who challenged the recall proceedings against him.', 'Sanchez'),
    petitioner('Carlito T. Tan', 'Butuan vice mayor who joined Sanchez in challenging the recall proceedings.'),
    petitioner('Celestino Marquez', 'Mayor of Pandi, Bulacan, identified in the secondary account of the recall case.', 'Marquez'),
  ],
  26: [petitioner('Romulo B. Macalintal', 'Challenged provisions of the Overseas Absentee Voting Act of 2003.', 'Macalintal'), ponente('Austria-Martinez')],
  27: [petitioner('Akbayan-Youth', 'Youth organization that sought special voter registration after the deadline.'), ponente('Buena')],
  28: [petitioner('Kabataan Party-List', 'Party-list group that challenged mandatory biometrics validation for voters.'), ponente('Perlas-Bernabe')],
  29: [
    petitioner('Lininding Pangandaman', 'Challenged COMELEC’s order for special elections in Lanao del Sur.', 'Pangandaman'),
    petitioner('Agapito A. Aquino', 'Congressional candidate who challenged his disqualification over the district residency requirement.', 'Aquino'),
    ponente('Ynares-Santiago'), ponente('Kapunan'),
  ],
  30: [
    petitioner('Patricio Tan', 'Negros Occidental resident who helped challenge the plebiscite for the creation of Negros del Norte.', 'Tan'),
    petitioner('Aurelio M. Umali', 'Challenged the exclusion of voters outside Cabanatuan from its city conversion plebiscite.', 'Umali'),
    petitioner('Province of Sulu', 'Provincial government that challenged its inclusion in the Bangsamoro Autonomous Region.'),
    respondent('Salvador C. Medialdea', 'Executive Secretary named as a respondent in the Province of Sulu case.', 'Medialdea'),
    ponente('Alampay'), ponente('Velasco, Jr.', 'Velasco'),
    justice('Leonen', 'Dissented in Umali and wrote the Court’s main opinion in Province of Sulu.'),
    justice('Dimaampao', 'Wrote a separate concurrence in Province of Sulu.'),
  ],
  31: [
    petitioner('Romulo B. Macalintal', 'Challenged the 2022 law postponing the barangay and Sangguniang Kabataan elections.', 'Macalintal'),
    petitioner('Lanang T. Ali, Jr.', 'Co-petitioner who challenged the Bangsamoro parliamentary districting laws.', 'Ali'),
    respondent('Bangsamoro Transition Authority Parliament', 'Interim legislature responsible for the districting laws challenged in Ali.', 'BTA Parliament'),
    justice('Kho, Jr.', 'Wrote the Court’s main opinion in Macalintal and joined Leonen’s partial dissent in Ali.', 'Kho'),
    justice('Zalameda', 'Wrote separately in Macalintal and wrote the Court’s main opinion in Ali.'),
    justice('Leonen', 'Wrote separately in Macalintal and concurred in part and dissented in part in Ali.'),
    justice('Rosario', 'Joined Leonen’s separate opinion in Ali.'),
    ...justices('Gesmundo, Singh, Dimaampao, Lazaro-Javier, Caguioa', 'Wrote separately in Macalintal (2023).'),
  ],
  32: [
    petitioner('United Democratic Opposition', 'Political opposition group that sought comparable media access to campaign against the proposed amendments.', 'UNIDO'),
    ponente('Barredo'),
    justice('Teehankee', 'Dissented and would have given the petition due course.'),
  ],
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const casePeople = new Map(Object.entries(peopleByCase).map(([id, people]) => {
  const names = new Map([comelec, ...people].flatMap(person => person.aliases.map(alias => [alias.toLowerCase(), person] as const)))
  const alternatives = [...names.keys()].sort((a, b) => b.length - a.length).map(escape).join('|')
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}-])(${alternatives})(?![\\p{L}\\p{N}-])`, 'giu')
  return [Number(id), {names, pattern}] as const
}))
