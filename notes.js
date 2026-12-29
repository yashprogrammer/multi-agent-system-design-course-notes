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
        "src/support_platform/agents/agents.py",
        "src/support_platform/app/api.py",
        "src/support_platform/shop/approvals.py",
        "src/support_platform/ai/checks.py",
        "src/support_platform/agents/engine.py",
        "src/support_platform/app/lambdas.py",
        "src/support_platform/ai/models.py",
        "src/support_platform/shop/payments.py",
        "src/support_platform/agents/runs.py",
        "src/support_platform/knowledge/search.py",
        "src/support_platform/agents/toolgate.py",
        "src/support_platform/app/worker.py"
      ]
    },
    {
      "file": "three-agents",
      "title": "The three agents",
      "summary": "What each agent is for, which tools it has, and which questions skip the agents.",
      "module": "app",
      "draft": true,
      "sources": [
        "src/support_platform/agents/agents.py",
        "src/support_platform/ai/checks.py",
        "src/support_platform/agents/engine.py",
        "src/support_platform/security/privacy.py",
        "src/support_platform/knowledge/search.py",
        "src/support_platform/shop/shop.py",
        "src/support_platform/agents/toolgate.py"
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
        "src/support_platform/shop/approvals.py",
        "src/support_platform/knowledge/documents.py",
        "src/support_platform/agents/engine.py",
        "src/support_platform/app/lambdas.py",
        "src/support_platform/integrations/mail.py",
        "src/support_platform/shop/payments.py",
        "src/support_platform/agents/runs.py",
        "src/support_platform/agents/toolgate.py",
        "src/support_platform/app/worker.py"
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
        "src/support_platform/agents/agents.py",
        "src/support_platform/shop/approvals.py",
        "src/support_platform/knowledge/documents.py",
        "src/support_platform/shop/helpdesk.py",
        "src/support_platform/security/identity.py",
        "src/support_platform/core/journal.py",
        "src/support_platform/security/people.py",
        "src/support_platform/security/policies/shared.cedar",
        "src/support_platform/security/policies/urban-nest.cedar",
        "src/support_platform/security/switches.py",
        "src/support_platform/core/tenants.py",
        "src/support_platform/agents/toolgate.py"
      ]
    }
  ]
};
