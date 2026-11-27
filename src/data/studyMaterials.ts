import { Flashcard, StudyNoteSection } from '../types';

export const STUDY_NOTES: StudyNoteSection[] = [
  {
    id: 'note-math-quad',
    subjectId: 'mathematics',
    topic: 'Quadratic Equations & Progressions',
    summary:
      'A quadratic equation has the standard form ax² + bx + c = 0 where a ≠ 0. It can be solved by factorization, completing the square, or applying the quadratic formula. The discriminant Δ = b² - 4ac determines the nature of the roots.',
    keyPoints: [
      'If b² - 4ac > 0, the equation has two distinct real roots.',
      'If b² - 4ac = 0, the equation has two equal (repeated) real roots.',
      'If b² - 4ac < 0, the roots are complex (no real roots).',
      'Sum of roots α + β = -b/a and product of roots αβ = c/a.',
    ],
    revisionChecklist: [
      'Always rearrange into ax² + bx + c = 0 before identifying a, b, and c.',
      'Check signs carefully when applying -b ± √(b² - 4ac).',
      'Verify final roots by substituting back into the original equation.',
    ],
    formulas: [
      {
        title: 'Quadratic Formula',
        expression: 'x = (-b ± √(b² - 4ac)) / 2a',
        variables: 'a = coefficient of x², b = coefficient of x, c = constant',
      },
      {
        title: 'Sum of Arithmetic Progression',
        expression: 'Sₙ = (n / 2)[2a + (n - 1)d]',
        variables: 'a = first term, d = common difference, n = number of terms',
      },
    ],
    definitions: [
      { term: 'Discriminant', meaning: 'The expression b² - 4ac that predicts whether roots are real, equal, or complex.' },
      { term: 'Common Difference (d)', meaning: 'The constant value added to get from one term to the next in an arithmetic progression.' },
    ],
    miniQuiz: [
      {
        question: 'What is the discriminant of x² - 6x + 9 = 0?',
        options: ['0', '36', '18', '-9'],
        correctIndex: 0,
        explanation: 'Δ = (-6)² - 4(1)(9) = 36 - 36 = 0, meaning the roots are real and equal.',
      },
      {
        question: 'For 2x² - 8x + 6 = 0, what is the sum of the roots?',
        options: ['4', '-4', '3', '8'],
        correctIndex: 0,
        explanation: 'Sum of roots = -b/a = -(-8)/2 = 4.',
      },
    ],
  },
  {
    id: 'note-eng-concord',
    subjectId: 'english',
    topic: 'Concord, Clauses & Idiomatic Usage',
    summary:
      'Concord refers to grammatical agreement between a subject and its verb in number and person. Exam passages frequently test compound subjects, indefinite pronouns, and correlative conjunctions.',
    keyPoints: [
      'Singular indefinite pronouns (each, everyone, neither, anybody) take singular verbs.',
      'With "neither...nor" and "either...or", the verb agrees with the closer noun or pronoun.',
      'Collective nouns (committee, team) take singular verbs when acting as a unit.',
      '"Scarcely" and "hardly" pair with "when", whereas "no sooner" pairs with "than".',
    ],
    revisionChecklist: [
      'Cross out interrupting prepositional phrases ("along with", "as well as") to locate the true subject.',
      'Check tense consistency across compound sentences.',
    ],
    formulas: [
      {
        title: 'Proximity Rule Pattern',
        expression: 'Neither [Subject A] nor [Subject B] + Verb(matches Subject B)',
        variables: 'Example: Neither the captain nor the players were late.',
      },
    ],
    definitions: [
      { term: 'Concord', meaning: 'Formal grammatical agreement in number and person between subject and verb.' },
      { term: 'Antonym', meaning: 'A word with the opposite meaning to another word in a given context.' },
    ],
    miniQuiz: [
      {
        question: 'Choose the correct verb: The principal, together with the vice principals, ___ attending the seminar.',
        options: ['is', 'are', 'were', 'have been'],
        correctIndex: 0,
        explanation: '"Together with" does not form a plural subject; the main subject is "The principal" (singular), requiring "is".',
      },
    ],
  },
  {
    id: 'note-phy-waves',
    subjectId: 'physics',
    topic: 'Kinematics, Waves & Electric Circuits',
    summary:
      'Uniformly accelerated linear motion connects displacement, velocity, acceleration, and time through four core equations. Wave propagation links speed, frequency, and wavelength, while DC circuits obey Ohm’s Law.',
    keyPoints: [
      'Gradient of a velocity–time graph gives acceleration; area under the graph gives displacement.',
      'When light enters a denser medium, speed and wavelength decrease while frequency remains unchanged.',
      'Resistors in series sum directly; resistors in parallel share the same potential difference.',
    ],
    revisionChecklist: [
      'Convert all quantities to SI units (meters, kilograms, seconds) before substituting.',
      'Distinguish scalar quantities (speed, mass) from vectors (velocity, force).',
    ],
    formulas: [
      {
        title: 'Equations of Uniform Motion',
        expression: 'v = u + at   |   s = ut + ½at²   |   v² = u² + 2as',
        variables: 'u = initial velocity, v = final velocity, a = acceleration, s = displacement, t = time',
      },
      {
        title: 'Wave Equation & Ohm’s Law',
        expression: 'v = fλ   |   V = IR   |   E = VIt',
        variables: 'f = frequency (Hz), λ = wavelength (m), V = voltage (V), I = current (A), R = resistance (Ω)',
      },
    ],
    definitions: [
      { term: 'Frequency (f)', meaning: 'Number of complete wave oscillations passing a point per second (measured in Hertz).' },
      { term: 'Refraction', meaning: 'Bending of a wave when passing obliquely into a medium of different optical density.' },
    ],
    diagramUrl: '/src/assets/images/study_science_diagram_1795775366245.jpg',
    miniQuiz: [
      {
        question: 'If a circuit has V = 24 V and R = 8 Ω, what current flows through it?',
        options: ['3 A', '192 A', '0.33 A', '16 A'],
        correctIndex: 0,
        explanation: 'By Ohm’s Law, I = V / R = 24 / 8 = 3 A.',
      },
    ],
  },
  {
    id: 'note-chem-stoich',
    subjectId: 'chemistry',
    topic: 'Atomic Orbitals, Mole Concept & Electrolysis',
    summary:
      'Chemical calculations revolve around the mole concept, linking mass, molar mass, and Avogadro’s constant. Understanding electron shells and redox reactions unlocks acids, salts, and electrolysis.',
    keyPoints: [
      'One mole of any substance contains 6.02 × 10²³ elementary entities.',
      'OIL RIG: Oxidation Is Loss of electrons (at Anode); Reduction Is Gain (at Cathode).',
      'Isotopes share identical chemical properties because they have the same electron configuration.',
    ],
    revisionChecklist: [
      'Always balance chemical equations before calculating reacting masses or volumes.',
      'Remember pH < 7 is acidic, pH = 7 is neutral, pH > 7 is alkaline.',
    ],
    formulas: [
      {
        title: 'Mole & Concentration Equations',
        expression: 'n = m / M   |   C = n / V(dm³)',
        variables: 'n = moles, m = mass (g), M = molar mass (g/mol), V = volume in dm³',
      },
    ],
    definitions: [
      { term: 'Isotopes', meaning: 'Atoms of the same element with equal proton numbers but different neutron counts.' },
      { term: 'Electrolyte', meaning: 'A molten or aqueous ionic compound that conducts electricity via mobile ions.' },
    ],
    diagramUrl: '/src/assets/images/study_science_diagram_1795775366245.jpg',
    miniQuiz: [
      {
        question: 'How many moles are in 20 g of NaOH (Na=23, O=16, H=1)?',
        options: ['0.5 mol', '2.0 mol', '1.0 mol', '0.25 mol'],
        correctIndex: 0,
        explanation: 'Molar mass of NaOH = 23 + 16 + 1 = 40 g/mol. Moles = 20 / 40 = 0.5 mol.',
      },
    ],
  },
  {
    id: 'note-bio-cell',
    subjectId: 'biology',
    topic: 'Cell Organization, Genetics & Ecology',
    summary:
      'Living organisms are organized from cells to tissues, organs, and systems. Energy enters ecosystems via photosynthetic producers and moves through food chains while genetic traits follow Mendelian inheritance.',
    keyPoints: [
      'Plant cells have cellulose walls, chloroplasts, and large vacuoles; animal cells lack cell walls.',
      'Xylem transports water upward; phloem translocates dissolved sugars bidirectionally.',
      'Only roughly 10% of energy transfers between successive trophic levels.',
    ],
    revisionChecklist: [
      'Use Punnett squares carefully to separate genotypic ratios (1:2:1) from phenotypic ratios (3:1).',
      'Memorize digestive enzymes, their substrates, and active pH media.',
    ],
    formulas: [
      {
        title: 'Photosynthesis Balanced Equation',
        expression: '6CO₂ + 6H₂O —(Light, Chlorophyll)→ C₆H₁₂O₆ + 6O₂',
        variables: 'Glucose is stored as starch; oxygen comes from photolysis of water.',
      },
    ],
    definitions: [
      { term: 'Osmosis', meaning: 'Movement of water molecules from high water potential to low water potential across a semi-permeable membrane.' },
      { term: 'Heterozygous', meaning: 'Possessing two different alleles (e.g., Tt) for a particular gene locus.' },
    ],
    diagramUrl: '/src/assets/images/study_science_diagram_1795775366245.jpg',
    miniQuiz: [
      {
        question: 'Which organelle synthesizes proteins from amino acids?',
        options: ['Ribosome', 'Vacuole', 'Centriole', 'Cell wall'],
        correctIndex: 0,
        explanation: 'Ribosomes translate mRNA instructions to assemble polypeptide chains.',
      },
    ],
  },
  {
    id: 'note-civ-rights',
    subjectId: 'civic-education',
    topic: 'Rule of Law, Human Rights & Democratic Values',
    summary:
      'Civic education builds informed participation in society. Core pillars include supremacy of the law, protection of fundamental human rights, civic responsibilities, and active resistance against political apathy.',
    keyPoints: [
      'A.V. Dicey’s three principles: Supremacy of Law, Equality before the Law, and Fundamental Rights.',
      'Rights carry corresponding duties—such as obeying traffic laws and paying taxes.',
      'An independent judiciary safeguards citizens from arbitrary executive power.',
    ],
    revisionChecklist: [
      'Contrast civic duties (obligatory, e.g., taxes) with voluntary civic participation.',
    ],
    formulas: [
      {
        title: 'Pillars of Rule of Law',
        expression: 'Supremacy of Law + Legal Equality + Judicial Independence',
        variables: 'Requires accessible courts and transparent governance.',
      },
    ],
    definitions: [
      { term: 'Political Apathy', meaning: 'Indifference or refusal by citizens to engage in voting and civic processes.' },
      { term: 'Orderliness', meaning: 'Habitual observance of rules, queues, and lawful procedures in public life.' },
    ],
    miniQuiz: [
      {
        question: 'Which institution primarily interprets constitutional rights disputes?',
        options: ['The Judiciary', 'The Electoral Commission', 'The Civil Service', 'Local Councils'],
        correctIndex: 0,
        explanation: 'Courts of law interpret statutes and constitutional protections impartially.',
      },
    ],
  },
  {
    id: 'note-eco-demand',
    subjectId: 'economics',
    topic: 'Scarcity, Elasticity & Macroeconomic Indicators',
    summary:
      'Economics studies how societies allocate scarce resources among competing wants. Microeconomics focuses on demand, supply, and firms; macroeconomics tracks GDP, inflation, banking, and trade.',
    keyPoints: [
      'Opportunity cost measures the true economic cost of any choice as the next best forgone alternative.',
      'When PED > 1, demand is elastic and lowering price increases total revenue.',
      'Transfer payments (pensions, grants) are excluded from GDP because no current output is produced.',
    ],
    revisionChecklist: [
      'Distinguish movement along a demand curve (price change) from a shift of the curve (income, taste, substitutes).',
    ],
    formulas: [
      {
        title: 'Price Elasticity & GDP Identity',
        expression: 'PED = %ΔQd / %ΔP   |   GDP = C + I + G + (X - M)',
        variables: 'C = consumption, I = investment, G = gov spending, X = exports, M = imports',
      },
    ],
    definitions: [
      { term: 'Monopoly', meaning: 'A market served by a single dominant seller with no close substitutes and high entry barriers.' },
      { term: 'Tariff', meaning: 'A customs tax placed on imported goods to raise revenue or protect local producers.' },
    ],
    miniQuiz: [
      {
        question: 'If price rises by 20% and quantity demanded drops by 10%, PED is:',
        options: ['0.5 (Inelastic)', '2.0 (Elastic)', '1.0 (Unitary)', '20.0'],
        correctIndex: 0,
        explanation: 'PED = 10% / 20% = 0.5, which is less than 1 (price inelastic).',
      },
    ],
  },
  {
    id: 'note-gov-systems',
    subjectId: 'government',
    topic: 'Constitutions, Federalism & Electoral Systems',
    summary:
      'Government examines how political authority is organized, limited, and transferred. Comparing presidential vs parliamentary models and rigid vs flexible constitutions explains how modern states operate.',
    keyPoints: [
      'Federal systems split constitutional powers between central and regional governments.',
      'Separation of powers checks tyranny through mutual oversight across branches.',
      'Proportional representation gives minority parties fair legislative presence.',
    ],
    revisionChecklist: [
      'Compare executive accountability in parliamentary (vote of no confidence) vs presidential (fixed term, impeachment) models.',
    ],
    formulas: [
      {
        title: 'Three Organs of State',
        expression: 'Legislature (Makes Law) ↔ Executive (Enforces Law) ↔ Judiciary (Interprets Law)',
        variables: 'Balanced via checks and balances.',
      },
    ],
    definitions: [
      { term: 'Federalism', meaning: 'Constitutional division of powers between national and sub-national governments.' },
      { term: 'Rigid Constitution', meaning: 'A constitution requiring special supermajority procedures to amend.' },
    ],
    miniQuiz: [
      {
        question: 'Which feature characterizes a parliamentary government?',
        options: ['Fusion of executive cabinet and legislature', 'Strict separation of cabinet from parliament', 'Hereditary president', 'Absence of opposition parties'],
        correctIndex: 0,
        explanation: 'Cabinet ministers are drawn from and accountable to the elected parliament.',
      },
    ],
  },
  {
    id: 'note-geo-maps',
    subjectId: 'geography',
    topic: 'Map Scale, Longitude Time & Landforms',
    summary:
      'Map reading transforms paper scales and contour lines into real-world terrain profiles. Earth rotation connects longitude directly to solar time, while plate tectonics and erosion sculpt landscapes.',
    keyPoints: [
      'Earth rotates 360° in 24 hours, equivalent to 15° per hour (4 minutes per 1°).',
      'Places East are ahead in time; places West are behind GMT.',
      'Closely packed contour lines denote steep escarpments; wide spacing indicates gentle plains.',
    ],
    revisionChecklist: [
      'Practice converting Representative Fractions (e.g., 1:50,000) to km/cm accurately.',
    ],
    formulas: [
      {
        title: 'Longitude Time Calculation',
        expression: 'Time Difference (hours) = Longitude Difference (°) / 15°',
        variables: 'Add time going East; subtract time going West.',
      },
    ],
    definitions: [
      { term: 'Isobar', meaning: 'A map isoline connecting locations with equal atmospheric pressure.' },
      { term: 'Igneous Rock', meaning: 'Crystalline rock formed from cooled molten magma or surface lava.' },
    ],
    miniQuiz: [
      {
        question: 'How many minutes correspond to 1° of longitude?',
        options: ['4 minutes', '15 minutes', '60 minutes', '1 minute'],
        correctIndex: 0,
        explanation: '60 minutes / 15° = 4 minutes per degree of longitude.',
      },
    ],
  },
  {
    id: 'note-cmp-logic',
    subjectId: 'computer-studies',
    topic: 'Number Bases, Logic Gates & Networking',
    summary:
      'Computers process all information as binary digits (bits). Logic gates implement Boolean algebra inside CPUs, while structured databases and layered network protocols enable reliable global software.',
    keyPoints: [
      'Binary (base 2) uses powers of 2; Hexadecimal (base 16) compactly represents 4 bits per digit.',
      'AND outputs 1 only if all inputs are 1; OR outputs 1 if at least one input is 1; NOT inverts.',
      'Primary keys enforce unique row identity in relational database tables.',
    ],
    revisionChecklist: [
      'Write out full truth tables for AND, OR, NOT, NAND, and NOR before exams.',
    ],
    formulas: [
      {
        title: 'Binary Place Values',
        expression: 'bₙ...b₂b₁b₀ = Σ bᵢ × 2ⁱ',
        variables: 'Example: 1010₂ = 8 + 0 + 2 + 0 = 10₁₀',
      },
    ],
    definitions: [
      { term: 'Volatile Memory', meaning: 'Memory such as RAM that loses stored data when power is turned off.' },
      { term: 'Router', meaning: 'Networking hardware that directs data packets between distinct IP networks.' },
    ],
    miniQuiz: [
      {
        question: 'What is 15₁₀ in binary?',
        options: ['1111₂', '1010₂', '1100₂', '1001₂'],
        correctIndex: 0,
        explanation: '8 + 4 + 2 + 1 = 15, so 15₁₀ = 1111₂.',
      },
    ],
  },
  {
    id: 'note-lit-devices',
    subjectId: 'literature',
    topic: 'Figurative Language, Drama & Poetic Structure',
    summary:
      'Literary appreciation interprets how writers shape meaning through imagery, sound devices, narrative voice, and dramatic structure.',
    keyPoints: [
      'Metaphors assert direct identity; similes compare using "like" or "as".',
      'Soliloquies let audiences hear a lone character’s inner conflict directly.',
      'Dramatic irony arises when the audience knows crucial facts hidden from characters.',
    ],
    revisionChecklist: [
      'Always link a literary device to its emotional or thematic effect in a passage.',
    ],
    formulas: [
      {
        title: 'Freytag’s Dramatic Arc',
        expression: 'Exposition → Rising Action → Climax → Falling Action → Denouement',
        variables: 'Tracks tension across narrative prose and drama.',
      },
    ],
    definitions: [
      { term: 'Oxymoron', meaning: 'Juxtaposition of two contradictory words (e.g., "living dead", "bitter sweet").' },
      { term: 'Elegy', meaning: 'A reflective, mournful poem written to honor someone who has died.' },
    ],
    miniQuiz: [
      {
        question: 'Which device attributes human emotions to non-human objects?',
        options: ['Personification', 'Alliteration', 'Hyperbole', 'Assonance'],
        correctIndex: 0,
        explanation: 'Personification endows inanimate things or ideas with human qualities.',
      },
    ],
  },
  {
    id: 'note-agr-soil',
    subjectId: 'agricultural-science',
    topic: 'Soil Fertility, Crop Rotation & Ruminant Digestion',
    summary:
      'Sustainable agriculture balances soil texture, nutrient cycling, modern mechanization, and livestock management to maximize yield without degrading farmland.',
    keyPoints: [
      'Loam combines balanced sand, silt, clay, and humus for optimal crop roots.',
      'Legumes host Rhizobium bacteria in root nodules to fix atmospheric nitrogen naturally.',
      'Ruminants digest cellulose across four compartments: Rumen, Reticulum, Omasum, and Abomasum.',
    ],
    revisionChecklist: [
      'Know deficiency symptoms for N (older leaf yellowing), P (purple tint), and K (leaf-edge scorching).',
    ],
    formulas: [
      {
        title: 'Ruminant Stomach Order',
        expression: 'Rumen → Reticulum → Omasum → Abomasum (True Stomach)',
        variables: 'Microbial fermentation occurs mainly in the rumen.',
      },
    ],
    definitions: [
      { term: 'Crop Rotation', meaning: 'Planned seasonal alternation of different crop families on the same plot.' },
      { term: 'Drip Irrigation', meaning: 'Targeted water delivery straight to plant roots via narrow emitters.' },
    ],
    miniQuiz: [
      {
        question: 'Which soil type drains fastest and holds the fewest nutrients?',
        options: ['Sandy soil', 'Clay soil', 'Loamy soil', 'Peat humus'],
        correctIndex: 0,
        explanation: 'Large sand particles create wide pore spaces causing rapid drainage and leaching.',
      },
    ],
  },
];

export const FLASHCARDS: Flashcard[] = [
  { id: 'fc-1', subjectId: 'mathematics', topic: 'Quadratic Equations', front: 'What is the quadratic formula?', back: 'x = (-b ± √(b² - 4ac)) / 2a' },
  { id: 'fc-2', subjectId: 'mathematics', topic: 'Trigonometry', front: 'Pythagorean trigonometric identity', back: 'sin²θ + cos²θ = 1' },
  { id: 'fc-3', subjectId: 'english', topic: 'Grammar', front: '"No sooner" pairs with which word?', back: '"than" (e.g., No sooner had he arrived than it rained.)' },
  { id: 'fc-4', subjectId: 'english', topic: 'Grammar', front: '"Scarcely / Hardly" pairs with which word?', back: '"when" (e.g., Scarcely had the bell rung when they entered.)' },
  { id: 'fc-5', subjectId: 'physics', topic: 'Waves', front: 'Wave speed formula', back: 'v = fλ (frequency × wavelength)' },
  { id: 'fc-6', subjectId: 'physics', topic: 'Electricity', front: 'Equivalent resistance for 2 resistors in parallel', back: '1/R = 1/R₁ + 1/R₂  ⇒  R = (R₁R₂)/(R₁ + R₂)' },
  { id: 'fc-7', subjectId: 'chemistry', topic: 'Atomic Structure', front: 'Maximum electrons in shell n', back: '2n² (K=2, L=8, M=18, N=32)' },
  { id: 'fc-8', subjectId: 'chemistry', topic: 'Electrochemistry', front: 'Where do oxidation and reduction occur in electrolysis?', back: 'Oxidation at the Anode; Reduction at the Cathode (AN OX, RED CAT).' },
  { id: 'fc-9', subjectId: 'biology', topic: 'Genetics', front: 'Which base replaces Thymine in RNA?', back: 'Uracil (U)' },
  { id: 'fc-10', subjectId: 'biology', topic: 'Plant Biology', front: 'Xylem vs Phloem function', back: 'Xylem carries water & minerals up; Phloem transports sugars.' },
  { id: 'fc-11', subjectId: 'civic-education', topic: 'Rule of Law', front: 'Three pillars of A.V. Dicey’s Rule of Law', back: '1. Supremacy of Law  2. Equality before Law  3. Fundamental Human Rights' },
  { id: 'fc-12', subjectId: 'economics', topic: 'Macroeconomics', front: 'Expenditure formula for GDP', back: 'GDP = C + I + G + (X - M)' },
  { id: 'fc-13', subjectId: 'government', topic: 'Systems', front: 'Federal vs Unitary State', back: 'Federal shares constitutional power with states; Unitary concentrates power in the central government.' },
  { id: 'fc-14', subjectId: 'geography', topic: 'Time Zones', front: 'Degrees of longitude per 1 hour', back: '15° of longitude = 1 hour (4 minutes per 1°).' },
  { id: 'fc-15', subjectId: 'computer-studies', topic: 'Number Systems', front: 'Decimal value of 1111₂', back: '15 (8 + 4 + 2 + 1)' },
  { id: 'fc-16', subjectId: 'literature', topic: 'Drama', front: 'What is Hamartia?', back: 'The tragic flaw or fatal error in judgment of a tragic hero.' },
  { id: 'fc-17', subjectId: 'agricultural-science', topic: 'Soil Science', front: 'Symbiotic bacteria in legume root nodules', back: 'Rhizobium (fixes atmospheric nitrogen into nitrates).' },
];
