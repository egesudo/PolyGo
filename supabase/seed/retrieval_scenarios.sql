-- Seed: 15 daily-life + 120 job-track conversation scenarios.
-- Idempotent: only inserts scenarios that are not already present (matched by title + path + role).
begin;
create temporary table _seed_scenarios (like public.retrieval_scenarios including defaults) on commit drop;

-- Direct Track (Daily Life) - 15 Scenarios
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, category) VALUES
('Ordering Coffee', 'Order a latte and handle a missing muffin.', 30, 'A1', 'Direct', 'Social'),
('Taxi to Airport', 'Provide directions and ask about fare.', 30, 'A1', 'Direct', 'Travel'),
('Grocery Checkout', 'Ask for a discount and handle a bag issue.', 30, 'A1', 'Direct', 'Daily'),
('Library Sign-up', 'Get a library card and ask for book limits.', 30, 'A2', 'Direct', 'Daily'),
('Doctor Appointment', 'Describe a cold and ask for a prescription.', 30, 'A2', 'Direct', 'Health'),
('Clothing Exchange', 'Return a shirt and ask for a different size.', 30, 'A2', 'Direct', 'Social'),
('Restaurant Booking', 'Make a reservation for 10 and handle a dietary alert.', 30, 'B1', 'Direct', 'Social'),
('Lost Passport', 'Report a lost document at the local police station.', 30, 'B1', 'Direct', 'Emergency'),
('Opening Bank Account', 'Discuss interest rates and required documents.', 30, 'B1', 'Direct', 'Social'),
('Apartment Rental', 'Negotiate a lease and ask about utility costs.', 30, 'B2', 'Direct', 'Social'),
('Public Debate', 'Argue for more parks at a town hall meeting.', 30, 'B2', 'Direct', 'Social'),
('Travel Complaint', 'Address a delayed flight at the service desk.', 30, 'B2', 'Direct', 'Travel'),
('Insurance Claim', 'Explain a minor car accident for a claim.', 30, 'C1', 'Direct', 'Business'),
('Lease Dispute', 'Argument with a landlord over a security deposit.', 30, 'C1', 'Direct', 'Business'),
('Consular Support', 'Navigate a complex visa renewal process.', 30, 'C2', 'Direct', 'Emergency');

-- Job Track (Workplace) - 10 scenarios per role (12 roles = 120 scenarios)

-- Software Engineer
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Morning Standup', 'Update your team on your recent PR and blockers.', 30, 'A2', 'Job', 'Software Engineer'),
('Code Review Feedback', 'Discuss changes needed for a complex feature merge.', 30, 'B1', 'Job', 'Software Engineer'),
('Technical Debt Pitch', 'Argue why refactoring is needed before the next sprint.', 30, 'B2', 'Job', 'Software Engineer'),
('API Integration Sync', 'Coordinate with a backend dev on a new endpoint.', 30, 'A2', 'Job', 'Software Engineer'),
('Bug Report Breakdown', 'Explain a critical production failure to the team.', 30, 'B1', 'Job', 'Software Engineer'),
('Documentation Request', 'Ask a colleague to document their legacy module.', 30, 'B1', 'Job', 'Software Engineer'),
('New Tool Evaluation', 'Present the benefits of switching to a new library.', 30, 'B2', 'Job', 'Software Engineer'),
('Incident Post-mortem', 'Analyze a system outage with stakeholders.', 30, 'C1', 'Job', 'Software Engineer'),
('Architecture Review', 'Defend your design choices to the CTO.', 30, 'C1', 'Job', 'Software Engineer'),
('Security Audit Response', 'Discuss patches needed after a vulnerability scan.', 30, 'C2', 'Job', 'Software Engineer');

-- Medical Doctor
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Patient History', 'Ask a new patient about their symptoms and history.', 30, 'A2', 'Job', 'Medical Doctor'),
('Prescription Explainer', 'Explain how to take a new medication to a senior.', 30, 'B1', 'Job', 'Medical Doctor'),
('ER Handover', 'Brief the surgical team on an incoming trauma patient.', 30, 'B2', 'Job', 'Medical Doctor'),
('Diagnosis Delivery', 'Discuss a challenging diagnosis with a family.', 30, 'B2', 'Job', 'Medical Doctor'),
('Consulting Specialist', 'Explain a complex case to a cardiologist.', 30, 'C1', 'Job', 'Medical Doctor'),
('Clinical Trial Update', 'Present patient data to the research board.', 30, 'C1', 'Job', 'Medical Doctor'),
('Ethics Committee', 'Argue for a specific treatment path in a tough case.', 30, 'C1', 'Job', 'Medical Doctor'),
('Surgery Prep', 'Coordinate with nurses on preoperative steps.', 30, 'B1', 'Job', 'Medical Doctor'),
('Insurance Denial', 'Call an insurance agent to appeal a rejected claim.', 30, 'B2', 'Job', 'Medical Doctor'),
('Discharge Summary', 'Give final instructions to a recovering patient.', 30, 'A2', 'Job', 'Medical Doctor');

-- Marketing Manager
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Ad Campaign Kickoff', 'Brief the creative team on a new social strategy.', 30, 'B1', 'Job', 'Marketing Manager'),
('Budget Cut Defense', 'Justify your Q3 spend to the Finance Director.', 30, 'B2', 'Job', 'Marketing Manager'),
('Influencer Outreach', 'Negotiate a contract with a popular creator.', 30, 'B1', 'Job', 'Marketing Manager'),
('Brand Refresh Pitch', 'Present new visual concepts to the CEO.', 30, 'C1', 'Job', 'Marketing Manager'),
('Feedback on Copy', 'Review ad headlines and request refinements.', 30, 'A2', 'Job', 'Marketing Manager'),
('Event Logistics', 'Coordinate with a vendor for a major launch party.', 30, 'A2', 'Job', 'Marketing Manager'),
('Competitor Analysis', 'Breakdown a rival launch during a team meeting.', 30, 'B2', 'Job', 'Marketing Manager'),
('Customer Persona', 'Explain your target audience to a new recruit.', 30, 'B1', 'Job', 'Marketing Manager'),
('SEO Strategy Sync', 'Discuss keyword priorities with the tech team.', 30, 'B1', 'Job', 'Marketing Manager'),
('Viral Crisis Response', 'Draft a statement regarding a negative trend.', 30, 'C1', 'Job', 'Marketing Manager');

-- HR Specialist
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Initial Screening', 'Call a candidate to discuss their background.', 30, 'A2', 'Job', 'HR Specialist'),
('Policy Update', 'Explain changes to the travel expense policy.', 30, 'B1', 'Job', 'HR Specialist'),
('Conflict Resolution', 'Mediate a dispute between two coworkers.', 30, 'B2', 'Job', 'HR Specialist'),
('Onboarding Session', 'Walk a new hire through their first week.', 30, 'A2', 'Job', 'HR Specialist'),
('Salary Negotiation', 'Discuss a counter-offer with a top candidate.', 30, 'B2', 'Job', 'HR Specialist'),
('Termination Meeting', 'Handle a difficult exit interview professionally.', 30, 'C1', 'Job', 'HR Specialist'),
('Benefit Enrollment', 'Help an employee choose their health plan.', 30, 'B1', 'Job', 'HR Specialist'),
('Remote Work Survey', 'Present findings on team morale to management.', 30, 'B2', 'Job', 'HR Specialist'),
('Diversity Training', 'Outline new inclusive hiring guidelines.', 30, 'C1', 'Job', 'HR Specialist'),
('Employee Milestone', 'Congratulate a team member on their 5th year.', 30, 'A1', 'Job', 'HR Specialist');

-- Airline Pilot
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Pre-flight Brief', 'Coordinate with the cabin crew on flight details.', 30, 'A2', 'Job', 'Airline Pilot'),
('ATC Communication', 'Request a higher cruise altitude for weather.', 30, 'B1', 'Job', 'Airline Pilot'),
('Technical Issue', 'Brief the co-pilot on a minor hydraulic warning.', 30, 'B2', 'Job', 'Airline Pilot'),
('Passenger Update', 'Announce a departure delay from the cockpit.', 30, 'B1', 'Job', 'Airline Pilot'),
('Emergency Protocol', 'Coordinate an emergency landing with ground control.', 30, 'C1', 'Job', 'Airline Pilot'),
('Divert Request', 'Explain why a fuel stop is needed in another city.', 30, 'B2', 'Job', 'Airline Pilot'),
('Maintenance Sync', 'Describe a landing gear vibration to a mechanic.', 30, 'B1', 'Job', 'Airline Pilot'),
('Security Concern', 'Brief the marshal on a disruptive flyer.', 30, 'C1', 'Job', 'Airline Pilot'),
('Weather Briefing', 'Analyze turbulence charts with the operations team.', 30, 'C1', 'Job', 'Airline Pilot'),
('Post-flight Log', 'Explain a minor system anomaly to the captain.', 30, 'B1', 'Job', 'Airline Pilot');

-- Executive Chef
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Menu Planning', 'Discuss seasonal ingredients with a local farmer.', 30, 'B1', 'Job', 'Executive Chef'),
('Service Rush', 'Coordinate the pass during a busy Saturday night.', 30, 'B2', 'Job', 'Executive Chef'),
('Vendor Negotiation', 'Argue for a better price on prime cuts of beef.', 30, 'B2', 'Job', 'Executive Chef'),
('Health Inspection', 'Explain your cooling storage process to an inspector.', 30, 'B1', 'Job', 'Executive Chef'),
('New Line Cook', 'Demonstrate a signature dish to a trainee.', 30, 'A2', 'Job', 'Executive Chef'),
('Dissatisfied Diner', 'Handle a complaint about an overcooked steak.', 30, 'B1', 'Job', 'Executive Chef'),
('Catering Proposal', 'Pitch a 5-course wedding menu to a couple.', 30, 'B2', 'Job', 'Executive Chef'),
('Kitchen Refit', 'Discuss layout changes with a contractor.', 30, 'B1', 'Job', 'Executive Chef'),
('Wine Pairing', 'Collaborate with the sommelier on a tasting event.', 30, 'C1', 'Job', 'Executive Chef'),
('Waste Audit', 'Instruct staff on reducing food spoilage.', 30, 'A2', 'Job', 'Executive Chef');

-- Lead Architect
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Client Pitch', 'Present initial model concepts for a luxury villa.', 30, 'B2', 'Job', 'Lead Architect'),
('Zoning Dispute', 'Argue for a height variance at the planning board.', 30, 'C1', 'Job', 'Lead Architect'),
('Site Visit', 'Coordinate with the foreman on structural issues.', 30, 'B1', 'Job', 'Lead Architect'),
('Material Selection', 'Discuss marble quality with a supplier.', 30, 'B1', 'Job', 'Lead Architect'),
('Budget Override', 'Explain why high-end glazing is necessary.', 30, 'B2', 'Job', 'Lead Architect'),
('Structural Failure', 'Analyze a beam crack with the engineer.', 30, 'C1', 'Job', 'Lead Architect'),
('Sustainable Design', 'Present solar integration plans to the board.', 30, 'B2', 'Job', 'Lead Architect'),
('Blueprint Review', 'Catch a measurement error with a junior drafter.', 30, 'B1', 'Job', 'Lead Architect'),
('Interior Collab', 'Sync with the lighting designer on a museum wing.', 30, 'B1', 'Job', 'Lead Architect'),
('Historic Preservation', 'Defend a facade change to the heritage society.', 30, 'C2', 'Job', 'Lead Architect');

-- Corporate Lawyer
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Contract Markup', 'Review a non-disclosure agreement with a client.', 30, 'B2', 'Job', 'Corporate Lawyer'),
('Deposition Prep', 'Brief a witness on what to expect in court.', 30, 'B1', 'Job', 'Corporate Lawyer'),
('Merger Talks', 'Negotiate intellectual property terms with counsel.', 30, 'C1', 'Job', 'Corporate Lawyer'),
('Compliance Check', 'Advise the CEO on new data privacy laws.', 30, 'B2', 'Job', 'Corporate Lawyer'),
('Litigation Strategy', 'Explain the risks of going to trial vs settling.', 30, 'C1', 'Job', 'Corporate Lawyer'),
('Client Retainer', 'Discuss billing structures with a startup founder.', 30, 'A2', 'Job', 'Corporate Lawyer'),
('IP Infringement', 'Draft a cease and desist letter for a client.', 30, 'B1', 'Job', 'Corporate Lawyer'),
('Board Meeting', 'Advise on fiduciary duties during a hostile bid.', 30, 'C2', 'Job', 'Corporate Lawyer'),
('Ethics Filing', 'Discuss a potential conflict of interest with a partner.', 30, 'B2', 'Job', 'Corporate Lawyer'),
('Settlement Call', 'Negotiate a $2M payout with opposing counsel.', 30, 'C1', 'Job', 'Corporate Lawyer');

-- Product Designer
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('UX Audit', 'Present findings from a recent user testing round.', 30, 'B1', 'Job', 'Product Designer'),
('Design Sprint', 'Lead the team through a sketching exercise.', 30, 'B1', 'Job', 'Product Designer'),
('Handover Sync', 'Explain a complex interaction to the front-end dev.', 30, 'B1', 'Job', 'Product Designer'),
('Stakeholder Feedback', 'Defend a controversial UI change to the PM.', 30, 'B2', 'Job', 'Product Designer'),
('Accessibility Check', 'Discuss color contrast issues with the QA lead.', 30, 'A2', 'Job', 'Product Designer'),
('Design System Update', 'Present new grid components to the department.', 30, 'B1', 'Job', 'Product Designer'),
('User Interview', 'Ask a participant about their pain points.', 30, 'A2', 'Job', 'Product Designer'),
('Brand Evolution', 'Pitch a more "playful" visual direction.', 30, 'C1', 'Job', 'Product Designer'),
('Mobile-First Pitch', 'Argue why the desktop app needs a rework.', 30, 'B2', 'Job', 'Product Designer'),
('Iconography Style', 'Request a more consistent set from the illustrator.', 30, 'A2', 'Job', 'Product Designer');

-- Researcher
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Grant Proposal', 'Argue for funding for a new biotech initiative.', 30, 'C1', 'Job', 'Researcher'),
('Peer Review', 'Critique a colleague''s methodology in a draft.', 30, 'B2', 'Job', 'Researcher'),
('Lab Safety Sync', 'Instruct a student on hazardous waste disposal.', 30, 'A2', 'Job', 'Researcher'),
('Symposium Presentation', 'Explain your findings to an international crowd.', 30, 'C1', 'Job', 'Researcher'),
('Data Anomaly', 'Discuss a strange result with the statistician.', 30, 'B1', 'Job', 'Researcher'),
('Ethical Approval', 'Present your human-trial plans to the board.', 30, 'C1', 'Job', 'Researcher'),
('Abstract Drafting', 'Shorten a 500-word summary into 200 words.', 30, 'B1', 'Job', 'Researcher'),
('Literature Review', 'Explain recent breakthroughs to a new hire.', 30, 'B1', 'Job', 'Researcher'),
('Patent Application', 'Describe a unique chemical process to a lawyer.', 30, 'C1', 'Job', 'Researcher'),
('Collaboration Invite', 'Propose a joint paper to a rival university.', 30, 'B2', 'Job', 'Researcher');

-- Project Manager
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Sprint Planning', 'Prioritize tickets based on developer capacity.', 30, 'B1', 'Job', 'Project Manager'),
('Scope Creep Denial', 'Explain why a new feature can''t fit in the MVP.', 30, 'B2', 'Job', 'Project Manager'),
('Stakeholder Update', 'Brief the client on a 2-week launch delay.', 30, 'B1', 'Job', 'Project Manager'),
('Resource Reallocation', 'Discuss moving devs to another project with HR.', 30, 'B2', 'Job', 'Project Manager'),
('Daily Sync', 'Keep the team focused on the current milestone.', 30, 'A2', 'Job', 'Project Manager'),
('Risk Assessment', 'Identify potential bottlenecks in the supply chain.', 30, 'C1', 'Job', 'Project Manager'),
('Budget Overrun', 'Present the financial gap to the executive team.', 30, 'C1', 'Job', 'Project Manager'),
('External Vendor Sync', 'Coordinate a delivery date for a crucial asset.', 30, 'B1', 'Job', 'Project Manager'),
('Retrospective', 'Facilitate a session on what went wrong in Q2.', 30, 'B2', 'Job', 'Project Manager'),
('Final Delivery', 'Handover the finished project to the operation lead.', 30, 'B1', 'Job', 'Project Manager');

-- Sales Executive
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Cold Call', 'Introduce your SaaS solution to a potential lead.', 30, 'B1', 'Job', 'Sales Executive'),
('Objection Handling', 'Counter a concern about high monthly pricing.', 30, 'B2', 'Job', 'Sales Executive'),
('Deal Closing', 'Finalize the terms of a enterprise contract.', 30, 'C1', 'Job', 'Sales Executive'),
('Product Demo', 'Walk a prospect through the dashboard features.', 30, 'A2', 'Job', 'Sales Executive'),
('Pipeline Review', 'Report your quarterly forecast to the VP.', 30, 'B2', 'Job', 'Sales Executive'),
('Partnership Pitch', 'Propose a referral program to a local agency.', 30, 'B1', 'Job', 'Sales Executive'),
('Client Churn Call', 'Try to save a customer who wants to cancel.', 30, 'C1', 'Job', 'Sales Executive'),
('Trade Show Pitch', 'Hook a passerby at a busy industry booth.', 30, 'A2', 'Job', 'Sales Executive'),
('Renewal Discussion', 'Upsell a current client to a premium tier.', 30, 'B1', 'Job', 'Sales Executive'),
('Territory Expansion', 'Present data on why to target the Nordic market.', 30, 'C1', 'Job', 'Sales Executive');

insert into public.retrieval_scenarios (title, description, task, xp_reward, difficulty, path, role, category)
select s.title, s.description, s.task, s.xp_reward, s.difficulty, s.path, s.role, s.category
from _seed_scenarios s
where not exists (
  select 1 from public.retrieval_scenarios r
  where r.title = s.title and r.path = s.path and coalesce(r.role, '') = coalesce(s.role, '')
);
commit;
