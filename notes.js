window.COURSE = {
  "title": "Multi-agent system design",
  "modules": [
    {"id": "app", "name": "The finished app"},
    {"id": "1", "name": "1. A useful agent"},
    {"id": "2", "name": "2. Safe and controlled"},
    {"id": "3", "name": "3. Reliable at scale"},
    {"id": "4", "name": "4. Proven"},
    {"id": "5", "name": "5. On AWS"}
  ],
  "notes": [
    {
      "file": "who-may-do-what",
      "title": "Who may do what",
      "summary": "The five roles in the app, and who decides on a refund.",
      "module": "app",
      "draft": true,
      "sources": [
        "src/support_platform/identity.py",
        "src/support_platform/approvals.py",
        "src/support_platform/helpdesk.py",
        "src/support_platform/people.py",
        "src/support_platform/documents.py",
        "src/support_platform/switches.py",
        "src/support_platform/tenants.py",
        "src/support_platform/policies/shared.cedar",
        "src/support_platform/policies/urban-nest.cedar"
      ]
    }
  ]
};
