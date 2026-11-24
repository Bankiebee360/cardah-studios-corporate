# V39 — Analytics and conversion tracking

Merge this patch into the existing repository root; do not delete other files. Production only. GA4 G-E1PJ9Y11KY. Analytics loads only after opt-in; decline is equally available and preferences can be reopened. Existing enquiry endpoint and automation unchanged.

Before deploying: GA4 Admin > Data streams > web stream > Enhanced measurement: turn OFF enhanced measurement (custom events replace selected features; avoids automatic form and outbound URL collection). Ensure no other Google tag is injected externally.

Events: page_view, project_view, service_view (50% visible), service_select, start_project_click, contact_click, generate_lead (successful API response), consultation_request (successful enquiry with date and time). Consultation request is not a confirmed booking. No personal form values, reference IDs, contact URLs or query strings are intentionally sent.

After deployment test decline, accept, page navigation, project page, successful test enquiry, and withdrawal. In GA4 mark generate_lead and optionally consultation_request as key events; register service_name, project_slug and contact_method as event-scoped custom dimensions. Do not count both lead and consultation request as separate unique customers.

Static checks only; live GA4, consent and backend integration require browser testing.
