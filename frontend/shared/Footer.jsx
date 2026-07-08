export function Footer() {
  return (
    <footer className="mt-16 border-t border-navy/10 bg-slate-50">
      <div className="tricolor-line h-1" />
      <div className="container py-10 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="font-bold text-navy text-lg mb-3">JanVikas AI</div>
          <p className="text-muted-foreground">AI-powered citizen feedback & constituency intelligence for evidence-based governance across Bharat.</p>
        </div>
        <div><div className="font-semibold mb-3">Modules</div>
          <ul className="space-y-1 text-muted-foreground"><li>Citizen Voice</li><li>AI Analytics Engine</li><li>Constituency Intelligence</li><li>Transparency Portal</li></ul></div>
        <div><div className="font-semibold mb-3">Aligned With</div>
          <ul className="space-y-1 text-muted-foreground"><li>Digital India</li><li>PM Gati Shakti</li><li>Smart Cities Mission</li><li>MyGov India</li></ul></div>
        <div><div className="font-semibold mb-3">Contact</div><p className="text-muted-foreground">Toll Free: 1800-XXX-XXXX<br />support@janvikas.gov.in</p></div>
      </div>
      <div className="bg-navy text-white/70 text-xs py-3 text-center">© 2026 JanVikas AI · Government of India · A digital public infrastructure initiative</div>
    </footer>
  )
}
