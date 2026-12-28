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
      "file": "big-picture",
      "title": "The big picture",
      "summary": "Every part of the platform on one map, and what happens to a message step by step.",
      "module": "app",
      "draft": true,
      "sources": [
        "src/support_platform/adapters/__init__.py",
        "src/support_platform/agents.py",
        "src/support_platform/api.py",
        "src/support_platform/approvals.py",
        "src/support_platform/checks.py",
        "src/support_platform/engine.py",
        "src/support_platform/lambdas.py",
        "src/support_platform/models.py",
        "src/support_platform/payments.py",
        "src/support_platform/runs.py",
        "src/support_platform/search.py",
        "src/support_platform/toolgate.py",
        "src/support_platform/worker.py"
      ]
    },
    {
      "file": "three-agents",
      "title": "The three agents",
      "summary": "What each agent is for, which tools it has, and which questions skip the agents.",
      "module": "app",
      "draft": true,
      "sources": [
        "src/support_platform/agents.py",
        "src/support_platform/checks.py",
        "src/support_platform/engine.py",
        "src/support_platform/privacy.py",
        "src/support_platform/search.py",
        "src/support_platform/shop.py",
        "src/support_platform/toolgate.py"
      ]
    },
    {
      "file": "queues",
      "title": "The four queues",
      "summary": "How jobs wait, get done and get retried: chats, payments, events and documents.",
      "module": "app",
      "draft": true,
      "sources": [
        "infra/app.py",
        "src/support_platform/adapters/sqlite.py",
        "src/support_platform/approvals.py",
        "src/support_platform/documents.py",
        "src/support_platform/engine.py",
        "src/support_platform/lambdas.py",
        "src/support_platform/mail.py",
        "src/support_platform/payments.py",
        "src/support_platform/runs.py",
        "src/support_platform/toolgate.py",
        "src/support_platform/worker.py"
      ]
    },
    {
      "file": "who-may-do-what",
      "title": "Who may do what",
      "summary": "The five roles in the app, and who decides on a refund.",
      "module": "app",
      "draft": true,
      "sources": [
        "infra/app.py",
        "src/support_platform/agents.py",
        "src/support_platform/approvals.py",
        "src/support_platform/documents.py",
        "src/support_platform/helpdesk.py",
        "src/support_platform/identity.py",
        "src/support_platform/journal.py",
        "src/support_platform/people.py",
        "src/support_platform/policies/shared.cedar",
        "src/support_platform/policies/urban-nest.cedar",
        "src/support_platform/switches.py",
        "src/support_platform/tenants.py",
        "src/support_platform/toolgate.py"
      ]
    }
  ]
};
