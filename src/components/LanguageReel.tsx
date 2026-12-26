const languages = ["Python", "Angular", "React", ".NET", "TypeScript", "JavaScript", "SQL Server", "REST APIs", "FastAPI", "Next.js"];

export function LanguageReel() {
  const loop = [...languages, ...languages];

  return (
    <div className="lang-reel" aria-label="Languages and frameworks">
      <div className="lang-track">
        {loop.map((item, index) => (
          <div className="lang-slide" key={`${item}-${index}`} aria-hidden={index >= languages.length}>
            <span className="lang-card">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
