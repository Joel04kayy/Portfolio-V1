import Navbar from '../components/Navbar'
import PushLink from '../components/PushLink'
import Image from 'next/image'

const learningGoals = [
  {
    title: 'Communication',
    focus: 'Explaining technical work more clearly',
    action: 'Provide regular progress updates and explain my projects in terms of what they do for the business. Share demonstrations and ask stakeholders for feedback before treating a solution as complete.',
    reflection: 'I became more comfortable discussing projects with both technical and non-technical coworkers. For the Sales Order Creation Agent and Power BI Customer Lookup, I had to explain not only what worked but why certain limitations or data relationships mattered. I learned that a good update is not a list of technical steps. It should tell someone what changed, what they can expect and what still needs attention.',
  },
  {
    title: 'Problem Solving',
    focus: 'Troubleshooting more independently',
    action: 'Use testing, documentation and smaller experiments to narrow down problems in D365, Power Automate, AI extraction and Power BI before asking for help.',
    reflection: 'I spent a lot of this term working through issues that did not have one obvious fix. When Playwright was blocked by browser security in the Task Recorder project, I tested another approach using Power Automate Desktop and an already-open browser. With the PDF extraction flow, I compared JSON output against the original PO instead of assuming a successful flow run meant the information was right. I got better at identifying the actual source of a problem and testing one change at a time.',
  },
  {
    title: 'Organization',
    focus: 'Managing several projects at once',
    action: 'Break development work into manageable stages, track testing and remaining issues, and keep project materials organized for handoff.',
    reflection: 'In the final months I had multiple projects at different stages, including the Customer Lookup report, PDF extraction flow, Task Recorder prototype and reporting work. Keeping the stages separate helped me avoid mixing unfinished research with completed work. For the extraction project, I maintained test results and shared the prompt and supporting documents with the team before leaving. This made me more aware that finishing the technical work is only part of completing a project.',
  },
  {
    title: 'Written Communication',
    focus: 'Improving documentation and handoff',
    action: 'Write instructions, test notes and project summaries that another person could use to understand or continue the work without needing me to explain every step.',
    reflection: 'I created or refined technical documentation for AI agents, Microsoft Foundry research, process automation and the sales-order extraction workflow. Near the end of the term, documenting the extraction prompt and test results became especially important because the team would need access after my co-op. I learned to include assumptions, limitations and examples of failures, not just a description of the intended solution.',
  },
  {
    title: 'Understanding Business Processes',
    focus: 'Designing around real requirements',
    action: 'Spend more time understanding why existing workflows operate the way they do, and consider data quality, permissions, human review and business rules before automating them.',
    reflection: 'I learned that technical feasibility does not automatically mean a process should be automated. The cash application investigation showed how reconciliation depends on exceptions and human judgment. The lead-time validation work showed how an inventory number can be misleading without understanding warehouses and reservations. These experiences helped me think beyond whether a flow can run and consider whether its result can be trusted.',
  },
]

const projects = [
  {
    title: 'Power BI Customer Lookup Dashboard',
    description: 'A Power BI report that lets users search for a customer by organization name or CST customer number and view the related addresses and contacts. One of my most complete projects of the term.',
    items: [
      'Replaced an Excel export-and-join approach that produced duplicate rows, since one customer can have several addresses and contacts.',
      'Investigated how CustomersV3, CustomerPostalAddresses and ContactPersons relate in D365 through party numbers and location IDs.',
      'Moved from exported data to production D365 OData entities so the report could refresh, working through permissions and contact emails that were missing in TEST and UAT.',
      'Rebuilt the model with relationships instead of one merged table, so selecting an address filters its contacts and selecting a contact narrows the addresses. Manual refresh was tested and working.',
    ],
  },
  {
    title: 'Sales Order PDF Extraction Automation',
    description: 'A Power Automate flow that takes a customer purchase-order PDF from Outlook and turns it into structured JSON for a downstream sales-order workflow.',
    items: [
      'Built the flow with an Outlook trigger, attachment processing, OneDrive storage, an AI Builder prompt, Parse JSON and validation conditions.',
      'Designed a schema covering order date, seller location, customer requisition, bill-to and ship-to, buyer email, customer account token, order lines and confidence fields.',
      'Refined the prompt so missing values stay empty, product codes and leading zeros are preserved, and nothing is invented that is not printed on the PO.',
      'Tested 11 purchase orders from Daltco and Guillevin against the originals, fixing address mix-ups and misread item numbers. A colleague confirmed the JSON feeds the next workflow, and I shared the prompt and test materials before leaving.',
    ],
  },
  {
    title: 'D365 Task Recorder & Power Automate Desktop Automation',
    description: 'Research into turning D365 Task Recorder recordings into reusable automation, instead of rebuilding each recorded action by hand in Power Automate Desktop (PAD).',
    items: [
      'Wrote a Python converter that reads an AXTR recording, extracts its XML and produces structured JSON steps that PAD can read and dispatch.',
      'Found that Playwright-launched browsers were blocked by company security controls, then proved PAD could attach to an already-open approved browser session.',
      'Confirmed a JavaScript-based D365 control click worked and demonstrated the converter and basic step dispatch. Navigation and full replay still needed work.',
    ],
  },
  {
    title: 'HPS PC Lead Time & Sales Order Validation',
    description: 'A read-only validation process that flags sales-order lines at risk of delayed shipping, with daily exception reports across CAHP, USHP, CADT and MXHA.',
    items: [
      'Checked open sales-order lines, dates, inventory at the shipping site and lead-time or released-quantity conditions.',
      'Learned that a negative inventory value from the API did not always mean a line was unfulfillable, since it could combine several warehouses and reservations.',
      'Separated lead-time exceptions from past-due lines and excluded non-actionable orders. Daily report emails were demonstrated while the rules kept being refined.',
    ],
  },
  {
    title: 'EngLink Weekly Reporting Automation',
    description: 'Support for automating a weekly EngLink operator usage report that was built by hand from a webpage, Excel and Word.',
    items: [
      'Helped structure a Copilot agent approach using a raw Excel export, the existing templates and detailed eligibility rules.',
      'Captured rules such as counting only the Operator role, mapping resource codes to teams, respecting away lists and overrides, and using a Monday-to-Monday window.',
      'Documented a possible PAD approach for pulling the webpage data automatically. Excel generation was working; the Word output and full automation were not confirmed complete.',
    ],
  },
  {
    title: 'Microsoft Foundry & Intelligent Process Agent Research',
    description: 'Research into Microsoft Foundry as a platform for governed AI solutions around D365, connected to the intelligent process agent concept from earlier in my co-op.',
    items: [
      'Prepared an overview and presentation covering agents, tools, identity, D365 integration, evaluation and security.',
      'Framed AI as the layer that interprets requests and coordinates approved actions, while D365 and deterministic rules validate and record transactions.',
      'Documented architectures for an agent that selects approved Task Recorder processes and runs them through a controlled automation layer, comparing PAD, Playwright and commercial tools.',
    ],
  },
  {
    title: 'Sales Order Creation Agent & Earlier Automation Work',
    description: 'The agent from my first term, which lets a user upload a purchase order in Teams and creates an open, unconfirmed sales order in D365. It stayed the foundation for the rest of my co-op.',
    items: [
      'Worked on the instructions, validation rules, quantity extraction, safe stop conditions and demonstrations.',
      'Testing showed the agent could create and read back an order, with one PO per conversation and a small number of lines keeping the proof of concept controlled.',
      'Earlier OCR, JSON schema and D365 entity-mapping work, plus research into OData options for creating orders without UI actions, gave me a base I used throughout this term.',
    ],
  },
  {
    title: 'Smaller Investigations & Collaborative Work',
    description: 'Smaller requests that gave me exposure to different business requirements and the collaborative side of IT work.',
    items: [
      'Helped review the month-end cash application and reconciliation process, which involved hundreds of payment journals, and possible Power Automate approaches with validation and exception handling.',
      'Looked into purchase-order receipt notifications through D365 Business Events.',
      'Discussed access and approval for a Global Commodity Team Planner agent built by a colleague, and helped with Power Automate knowledge sharing and troubleshooting.',
    ],
  },
]

export default function WorkTerm4() {
  return (
    <main className="min-h-screen text-label relative">
      <Navbar />

      <section className="pt-32 sm:pt-36 pb-32 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <PushLink href="/experience#work-term-reports" direction="left" className="back-button glass glass-pill lg-press">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 18 9 12l6-6" />
            </svg>
            Experience
          </PushLink>
          <h1 className="large-title text-center mb-8 sm:mb-10">Work Term 4 Report</h1>

          <div className="glass glass-card p-6 sm:p-8 mb-5">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-32 h-32 shrink-0 flex items-center justify-center overflow-hidden rounded-full ring-1 ring-white/30 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] bg-white p-4">
                <Image
                  src="/HPSlogo.jpeg"
                  alt="Hammond Power Solutions logo"
                  width={112}
                  height={112}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold tracking-[-0.025em] mb-1">Hammond Power Solutions</h2>
                <h3 className="text-lg font-semibold text-tint mb-2">Business Systems IT Co-op</h3>
                <p className="text-label-2 mb-2">September 2026 - December 2026</p>
                <p className="text-label-2">Co-op Work Term 4</p>
              </div>
            </div>
          </div>

          <div>
            <div className="space-y-5">
              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Introduction</h3>
                <p className="text-label-2">This report covers the final four months of my eight-month co-op at Hammond Power Solutions (HPS). My first four months gave me a foundation in Dynamics 365 Finance & Operations (D365 F&O), Power Automate, Copilot Studio and the way the Business Systems team supports the company. By September, I was no longer just learning where things were or how the systems worked. I was using that knowledge to take on more involved projects, troubleshoot problems independently and build solutions that other people could actually test and use.</p>
                <p className="text-label-2 mt-4">The biggest difference in this term was the variety of work. I continued with sales-order and AI automation projects from earlier in the co-op, but I also worked on a Power BI customer lookup report, a Python and Power Automate Desktop prototype, a scheduled sales-order validation process, and a new purchase-order PDF extraction flow. Some projects reached a working stage; others remained proofs of concept or investigations. In this report, I want to explain both what I accomplished and what I learned from the parts that were not straightforward.</p>
              </section>

              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Information About the Employer</h3>
                <p className="text-label-2">Hammond Power Solutions is a Canadian manufacturer of dry-type transformers and power quality equipment for industrial, commercial, infrastructure and other applications. Its operations depend on systems that connect customer orders, production, inventory and business reporting. The Business Systems team supports these processes using D365 F&O, Microsoft Power Platform, data tools and newer AI technologies.</p>
                <p className="text-label-2 mt-4">I worked on the Business Systems IT team under Vikas Mishra and collaborated with coworkers from IT and other departments. In this second term I was more comfortable reaching out to people to confirm requirements, ask about D365 data, request access or demonstrate a solution. Working with people such as Navdeep Singh, Jaffar Shubber, Danny Chung, Vince Magno and other colleagues helped me see how much business context matters when developing an automation.</p>
              </section>

              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Goals & Reflections</h3>
                <p className="text-label-2 mb-6">At the halfway point of my co-op, I already understood the basic systems and had experience with several HPS workflows. My goals for the last four months were about improving the quality of my work, taking more ownership and communicating results clearly, rather than simply getting familiar with the company.</p>
                <div className="space-y-6">
                  {learningGoals.map((goal) => (
                    <div key={goal.title}>
                      <h4 className="text-lg font-semibold tracking-[-0.015em] mb-2">{goal.title}</h4>
                      <p className="text-tint font-medium mb-2">{goal.focus}</p>
                      <p className="text-label-2 mb-2"><span className="font-semibold text-label">Action plan:</span> {goal.action}</p>
                      <p className="text-label-2"><span className="font-semibold text-label">Reflection:</span> {goal.reflection}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Job Description & Key Projects</h3>
                <p className="text-label-2 mb-6">My role involved investigating business-system requirements, building and testing automations, working with D365 data, creating reports and documenting possible improvements. These were the main parts of my work, with extra emphasis on September through December.</p>
                <div className="space-y-6">
                  {projects.map((project) => (
                    <div key={project.title}>
                      <h4 className="text-lg font-semibold tracking-[-0.015em] mb-2">{project.title}</h4>
                      <p className="text-label-2 mb-3">{project.description}</p>
                      <ul className="list-disc pl-6 text-label-2 space-y-2">
                        {project.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-6 rounded-2xl bg-[var(--field-fill)] shadow-[inset_0_0_0_1px_var(--separator)] p-5">
                  <h4 className="text-lg font-semibold tracking-[-0.015em] mb-3">Tools Across the Co-op</h4>
                  <p className="text-label-2">Power Automate cloud flows, Power Automate Desktop, Copilot Studio, AI Builder, Dynamics 365 F&O, OData, Power BI, Power Query, Python, XML and JSON.</p>
                </div>
              </section>

              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Technical & Professional Development</h3>
                <p className="text-label-2">Over the full eight months I became more confident moving between these technologies rather than viewing each as a separate tool. A customer-data problem might require understanding D365 entity keys, fixing a Power Query relationship and then explaining the resulting report to a user. An AI extraction problem might require changing a prompt, validating JSON and checking the original document.</p>
                <p className="text-label-2 mt-4">I also improved at knowing when to ask for input. I could investigate many technical issues myself, but understanding a business process often required someone who worked with it every day. I learned to ask more specific questions, show the result of my testing and keep track of what had actually been verified. That made conversations with coworkers more productive and helped me take greater responsibility for my work.</p>
              </section>

              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Conclusions</h3>
                <p className="text-label-2">Looking back, the last four months were the part of my co-op where I felt I made the most progress. At the beginning of the placement, I was learning how the company and its systems fit together. By the end, I was building reports using production D365 data, testing AI-based document extraction, writing Python conversion scripts, troubleshooting Power Automate and contributing to discussions about larger automation ideas.</p>
                <p className="text-label-2 mt-4">Not every project reached the same stage, and I think that is an important part of the experience. I learned that good business systems work is not just about making something run. It is about understanding the data, respecting existing processes, checking the result and leaving enough documentation for someone else to continue.</p>
                <p className="text-label-2 mt-4">Overall, I am grateful for the opportunity to spend eight months at HPS. The experience helped me become more independent, more comfortable communicating with coworkers and more confident taking on unfamiliar technical problems. It also gave me a much clearer idea of the kind of work I enjoy: finding a repetitive or confusing business process, understanding why it works the way it does and using technology to make it better.</p>
              </section>

              <section className="glass glass-card reveal p-6 sm:p-8">
                <h3 className="section-title mb-4">Acknowledgements</h3>
                <p className="text-label-2">I would like to thank my manager, Vikas Mishra, and everyone on the Business Systems team for their guidance throughout my eight months at HPS. I especially appreciate the coworkers who took time to answer questions, review my work, explain business processes and help me test ideas. Their support made it possible for me to take on more challenging projects and get more out of the co-op experience.</p>
              </section>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
