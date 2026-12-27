/* ===== SKILL GRAPH DATA =====
   This is the only file to edit when you learn something new.

   Each skill is  'Name': ['source', 'source', ...]
   A source is an id from `sources` below, or a course name written as 'c:Course name'.
   Levels are worked out from the sources (see levelOf in skill-graph.js), so there is
   nothing to rate by hand: add the job or project and the dot grows by itself.
   `from` and `to` draw the timeline; leave `to` empty for something still running.
   `capped: true` means a project lifts a skill to Applied at most. */
window.SKILL_DATA = {
    name: 'Aashik',

    levels: {
        4: ['Core', 'Used in several jobs, or in a job and in projects'],
        3: ['Professional', 'Used in a job, or in several projects'],
        2: ['Applied', 'Built with it in a project or research internship'],
        1: ['Foundation', 'Coursework, certificate or self-study']
    },

    sources: {
        meerblick: { type: 'job', from: '2025-11', to: '2026-01', name: 'Meerblick.de', role: 'Full-Stack Developer (Working Student)', when: 'Nov 2025 – Jan 2026', text: 'Rebuilt the frontend in React and Tailwind CSS, and built the Node.js layer that connects it to the HRS hotel reservation API.' },
        otterstone: { type: 'job', from: '2025-05', to: '2025-08', name: 'OtterStone', role: 'Full-Stack Developer (Working Student)', when: 'May 2025 – Aug 2025', text: 'Delivered Django, PostgreSQL and React applications, with interactive Konva.js graphics and automated Docker deployments.' },
        ey: { type: 'job', from: '2021-11', to: '2024-09', name: 'EY GDS', role: 'Associate, AI & Software Engineering', when: 'Nov 2021 – Sep 2024', text: 'Worked on natural-language-to-SQL with GPT-4, LLM evaluation, React and .NET web apps, and Unity VR training.' },
        nodal: { type: 'research', from: '2020-09', to: '2021-06', name: 'Nodal Centre for Research & AI', role: 'Research Intern, Sensor Fusion', when: 'Sep 2020 – Jun 2021', text: 'Calibrated a LiDAR and a depth camera with Autoware for a self-driving vehicle platform.' },
        pdf: { type: 'project', capped: true, name: 'Local PDF Translator', role: 'Open source', when: 'Dec 2026', url: 'https://github.com/iamaashikms/local_pdf_translator', text: 'Translates PDFs into English on your own computer and keeps the layout, images and tables.' },
        kelkkam: { type: 'project', capped: true, name: 'Kelkkam', role: 'Open source', when: 'Dec 2026', url: 'https://github.com/iamaashikms/kelkkam-malayalam-tts', text: 'Offline Malayalam text to speech with 15 voices and a local API.' },
        studio: { type: 'project', capped: true, name: 'Video Studio', role: 'Personal project', when: 'Dec 2026', url: 'https://github.com/iamaashikms/video-studio', text: 'Video editor that runs on your own computer, edited by hand or by typing what you want.' },
        office: { type: 'project', name: 'Smart Office IoT', role: 'Universität Stuttgart', when: 'Mar 2025 – Jul 2025', url: 'https://github.com/MarioScheich/Smart-office-space-project', text: 'Raspberry Pi sensor pipeline over RabbitMQ and MQTT, with email alerts when air quality drops.' },
        email: { type: 'project', name: 'Web Email Extractor', role: 'Open source', when: 'Mar 2025 – Present', url: 'https://github.com/iamaashikms/WebEmailScraper', text: 'Python tool that finds email addresses in static, obfuscated and JavaScript-rendered pages.' },
        classroom: { type: 'project', name: 'Smart Classroom', role: 'Government Engineering College, Thrissur', when: 'Oct 2019 – Dec 2019', url: 'https://github.com/iamaashikms/Design_project2019', text: 'NodeMCU system that runs lights and fans from occupancy and temperature, cutting energy use by 20%.' },
        msc: { type: 'study', from: '2024-10', to: '', name: 'M.Sc. Smart Systems', role: 'Universität Stuttgart', when: 'Oct 2024 – Present', text: 'Computer Vision, Data Fusion & Resilience in Sensor Networks, Detection & Pattern Recognition, and Software Engineering for Real-Time Systems.' },
        btech: { type: 'study', from: '2017-08', to: '2021-06', name: 'B.Tech. Electrical & Electronics', role: 'APJ Abdul Kalam Technological University', when: 'Aug 2017 – Jun 2021', text: 'Control, power electronics, machines, signal processing, embedded systems and programming.' },
        cert: { type: 'study', name: 'Certificates', role: 'Microsoft, SAFe, MathWorks, Udemy, NPTEL', when: '', text: 'Azure Fundamentals (AZ-900), SAFe 6 Scrum Master (expired 2024), Linux and Git, MATLAB Onramp, Redux Toolkit, Webpack 2, and Demystifying Networking.' },
        self: { type: 'study', name: 'Self-taught', role: 'Everyday tools', when: '', text: 'Tools I picked up alongside work and study.' }
    },

    disciplines: [
        { name: 'AI & Perception', color: '#7c3aed', groups: {
            'LLMs': { 'LLM Integration': ['ey', 'studio'], 'Prompt Engineering': ['ey'], 'Text-to-SQL': ['ey'], 'LLM Evaluation': ['ey'] },
            'Local AI': { 'Machine Translation': ['pdf'], 'Speech Synthesis': ['kelkkam'], 'OCR': ['pdf'] },
            'ML Basics': { 'Pattern Recognition': ['msc'], 'Neural Networks': ['c:Soft Computing'], 'Fuzzy Logic': ['c:Soft Computing'], 'Genetic Algorithms': ['c:Soft Computing'], 'scikit-learn': ['self'], 'NumPy & Pandas': ['self'] },
            'Vision': { 'Camera Calibration': ['nodal', 'msc'], 'Image Processing': ['msc'], 'OpenCV': ['msc'] },
            'Sensor Fusion': { 'LiDAR–Camera Fusion': ['nodal', 'msc'], 'Point Clouds': ['nodal'], 'Autoware': ['nodal'], 'Kalman Filtering': ['msc'] }
        } },
        { name: 'Software', color: '#2563eb', groups: {
            'Languages': { 'Python': ['otterstone', 'ey', 'office', 'email', 'pdf', 'kelkkam', 'c:Computer Programming'], 'JavaScript': ['meerblick', 'otterstone', 'ey'], 'SQL': ['otterstone', 'ey'], 'C#': ['ey'], 'C': ['c:Computer Programming', 'c:Microprocessor and Embedded Systems'], 'Java': ['c:Object Oriented Programming'], 'TypeScript': ['pdf', 'studio'] },
            'Frontend': { 'React': ['meerblick', 'otterstone', 'ey', 'pdf', 'studio'], 'HTML & CSS': ['meerblick', 'otterstone', 'ey'], 'Tailwind CSS': ['meerblick', 'pdf'], 'SCSS': ['ey'], 'Konva.js': ['otterstone'], 'Redux Toolkit': ['cert'] },
            'Backend': { 'REST APIs': ['meerblick', 'ey', 'office', 'pdf', 'kelkkam'], 'Auth & Access': ['meerblick', 'otterstone'], 'Django': ['otterstone'], 'FastAPI': ['ey', 'pdf', 'kelkkam'], 'Node.js': ['meerblick', 'studio'], '.NET 6': ['ey'] },
            'Databases': { 'PostgreSQL': ['otterstone'], 'SQL Server': ['ey'], 'MySQL': ['self'] },
            'DevOps': { 'Docker': ['otterstone'], 'GitHub Actions': ['otterstone', 'kelkkam'], 'DigitalOcean': ['otterstone'], 'Azure': ['ey', 'cert'], 'Azure DevOps': ['self'], 'Git': ['cert'], 'Linux': ['cert'] },
            'Data': { 'XML to JSON': ['meerblick'], 'Selenium': ['email'], 'Web Scraping': ['email'] },
            'Foundations': { 'Code Review': ['ey'], 'Automated Testing': ['pdf', 'kelkkam'], 'Data Structures': ['c:Data Structures'], 'OOP': ['c:Object Oriented Programming'], 'Real-Time Software': ['msc'] }
        } },
        { name: 'Embedded & IoT', color: '#0f8a6c', groups: {
            'Boards': { 'Raspberry Pi': ['office'], 'NodeMCU': ['classroom'], '8051 & 8085': ['c:Microprocessor and Embedded Systems', 'c:Digital Circuits and Embedded Systems Lab'] },
            'Sensors': { 'Temp & Humidity': ['office', 'classroom'], 'Air Quality': ['office'], 'PIR Occupancy': ['classroom'], 'LiDAR': ['nodal'], 'Depth Camera': ['nodal'], 'Transducers': ['c:Measurements and Instrumentation', 'c:Industrial Instrumentation & Automation'] },
            'Messaging': { 'MQTT': ['office'], 'RabbitMQ': ['office'], 'Event Alerts': ['office'], 'Networking': ['cert'] },
            'Automation': { 'Closed-Loop Control': ['classroom'], 'PLC Basics': ['c:Industrial Instrumentation & Automation'] }
        } },
        { name: 'Electrical', color: '#b45309', groups: {
            'Control': { 'Linear Control': ['c:Linear Control Systems'], 'PID Tuning': ['c:Advanced Control Theory', 'c:Systems and Control Lab'], 'State Space': ['c:Advanced Control Theory'], 'MATLAB & Simulink': ['cert', 'c:Systems and Control Lab', 'c:Digital Signal Processing'] },
            'Signals': { 'Signals & Systems': ['c:Signals and Systems'], 'DSP': ['c:Digital Signal Processing'], 'FIR & IIR Filters': ['c:Digital Signal Processing'] },
            'Electronics': { 'Analog Circuits': ['c:Analog Electronic Circuits', 'c:Electronic Circuits Lab'], 'Digital Logic': ['c:Digital Electronics and Logic Design', 'c:Digital Circuits and Embedded Systems Lab'], 'Power Electronics': ['c:Power Electronics', 'c:Power Electronics & Drives Lab'] },
            'Machines': { 'Motors & Generators': ['c:DC Machines and Transformers', 'c:Synchronous and Induction Machines', 'c:Electrical Machines Lab I', 'c:Electrical Machines Lab II'], 'Electric Drives': ['c:Electric Drives', 'c:Power Electronics & Drives Lab'], 'EVs & Hybrids': ['c:Electric and Hybrid Vehicles'] },
            'Energy': { 'Power Systems': ['c:Power Generation, Transmission and Protection', 'c:Power System Analysis', 'c:Power System Lab'], 'Smart Grids': ['c:Distributed Generation and Smart Grids'], 'System Design': ['c:Electrical System Design'], 'Energy Auditing': ['c:Energy Management and Auditing'] }
        } },
        { name: 'XR & Teamwork', color: '#be185d', groups: {
            'XR': { 'Unity': ['ey'], 'VR Training': ['ey'], 'Digital Twins': ['ey'] },
            'Teamwork': { 'Agile & Scrum': ['cert'] }
        } }
    ]
};
