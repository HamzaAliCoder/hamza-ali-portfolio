import styled from "styled-components";

const Timeline = styled.div`
  position: relative;
  padding-left: 2rem;
  display: grid;
  gap: 2rem;

  &::before {
    content: "";
    position: absolute;
    left: 16px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: linear-gradient(
      180deg,
      rgba(168, 85, 247, 0.4),
      rgba(34, 211, 238, 0.1)
    );
  }

  @media (min-width: 1024px) {
    padding-left: 3rem;
  }
`;

const TimelineItem = styled.div`
  position: relative;
  padding-left: 2rem;

  &::before {
    content: "";
    position: absolute;
    left: -6px;
    top: 20px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--gradient-accent);
    box-shadow: 0 0 18px rgba(168, 85, 247, 0.5);
  }
`;

const TimelineContent = styled.div`
  background: rgba(3, 6, 23, 0.75);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 1.8rem;
  box-shadow: var(--shadow);
`;

const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.9rem;
  color: var(--text-secondary);
  letter-spacing: 0.05em;
  text-transform: uppercase;
  span {
    color: var(--text-secondary);
  }
`;

const Date = styled.span`
  color: var(--accent-light);
`;

const Company = styled.h3`
  margin: 0.8rem 0 0.2rem;
  color: var(--white);
  font-size: 1.4rem;
`;

const Role = styled.p`
  color: var(--text-secondary);
  margin-bottom: 1rem;
  font-weight: 600;
  letter-spacing: 0.03em;
`;

const Description = styled.ul`
  color: var(--text-light);
  font-size: 0.95rem;
  line-height: 1.7;
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.6rem;

  li {
    position: relative;
    padding-left: 1.4rem;

    &::before {
      content: "▹";
      position: absolute;
      left: 0;
      color: var(--accent);
    }
  }
`;

const experience = [
  {
    id: 1,
    company: "Appify Tech",
    role: "Software Engineer / Software Developer",
    date: "03/2023 - 01/2025",
    location: "Lahore, Pakistan",
    description: [
      "Developed and deployed scalable web applications for healthcare and event management platforms using PHP, MySQL, and JavaScript.",
      "Designed and optimized RESTful APIs and relational database schemas, improving data processing speed and reducing query response time by 45%.",
      "Built secure and reliable cloud-based systems, contributing to a 35% improvement in application performance and stronger user retention.",
      "Collaborated in Agile sprint cycles, conducted code reviews, and contributed to maintainable, high-performance software delivery.",
    ],
  },
  {
    id: 2,
    company: "Dextrologix",
    role: "Software Engineer",
    date: "09/2022 - 02/2023",
    location: "Lahore, Pakistan",
    description: [
      "Engineered full-stack web applications using React.js, Node.js, and MySQL, achieving faster load times and improved UI responsiveness.",
      "Integrated third-party APIs including Stripe, Mailchimp, and Google Maps to enhance platform functionality and user engagement.",
      "Supported deployment, maintenance, and version control workflows using Git and cPanel, helping maintain reliable application uptime.",
      "Improved backend and frontend performance through optimization of application logic, API integrations, and database usage.",
    ],
  },
  {
    id: 3,
    company: "CodeSprint Bootcamp",
    role: "Founder & Lead Mentor",
    date: "04/2023 - Present",
    location: "Lahore, Pakistan",
    description: [
      "Founded and led a 12-member developer team focused on web technologies, full-stack development, and peer learning.",
      "Conducted coding workshops, project sessions, and mentoring activities that improved participant skill proficiency and project completion rates.",
      "Supported aspiring developers in strengthening practical software engineering skills through collaborative learning and guided project work.",
    ],
  },
];

const Experience = () => {
  return (
    <Timeline>
      {experience.map((item) => (
        <TimelineItem key={item.id}>
          <TimelineContent>
            <Meta>
              <Date>{item.date}</Date>
              <span>{item.location}</span>
            </Meta>
            <Company>{item.company}</Company>
            <Role>{item.role}</Role>
            <Description>
              {item.description.map((desc, i) => (
                <li key={i}>{desc}</li>
              ))}
            </Description>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
};

export default Experience;
