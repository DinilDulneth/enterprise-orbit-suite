# Enterprise Orbit Suite

Build a for a business management software suite. It's a presentation-only UI prototype with dummy data.

Structure:

A hub/home screen showing 10 software cards in a responsive grid (like the attached slide). Each card has: a number badge (01–10), an icon, a title, and a one-line description. Each card is clickable and opens that software's own screen.

Each of the 10 software screens is a self-contained mini-app UI with a shared layout:

Top bar with the software name + icon

A "← Back to Home" button top-left that returns to the hub (must work from every screen)

Left sidebar with 3–5 dummy menu items for that module

Main area: a stat row (3–4 KPI cards with dummy numbers), a dummy data table with 5–8 rows, and a "＋ Add New" button (non-functional or opens an empty dummy modal)

Use dummy/fake data only — no real persistence, no API calls

The 10 modules (from the slide):

Sales & Billing — invoices, quotations, payments

Inventory — overall stock monitoring

Stock & Warehouse — stock movements, transfers, warehouses

Procurement — purchasing, suppliers, purchase orders

HR Management — employee records, attendance, leave

Accounting & Finance — income, expenses, cash flow, reports

CRM — customers, leads, follow-ups

Supplier & Vendor — supplier records, performance, agreements

Multi-Branch — centralized operations across branches

Reporting & Analytics — dashboards and insights

Manufacturing, Logistics & Operations

Advanced modules for production, quality, fleet, distribution and project execution.

11

Manufacturing

Production planning and operations

12

Production Control

Schedules, workflows and output

13

Raw Materials

Tracking and consumption

14

Quality Control

Inspections and quality records

15

Maintenance

Machinery maintenance schedules

16

Fleet & Vehicle

Tracking, maintenance and fuel

17

Distribution

Product distribution and delivery

18

Logistics

Transportation and dispatch tracking

19

Document Mgmt

Digital documents and approvals

20

Project Mgmt

Tasks, deadlines and progress

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://enterprise-orbit-suite.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5b6432a0-ea64-4a22-818e-78ea239f3023).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
