# Showcase

Projects built with Adire UI, shown on the website's [Showcase](https://www.adire-ui.com/showcase) page.

## Add your project

Open a pull request that makes two changes:

1. Add a screenshot of the top of your site, 1440 by 900 pixels, to `apps/site/public/showcase/`, such as `my-app.jpg`.
2. Add an entry to `projects.json` in this folder:

   ```json
   {
     "name": "My app",
     "url": "https://example.com",
     "tagline": "Invoices for small shops",
     "image": "/showcase/my-app.jpg"
   }
   ```

Each entry needs all four fields. `tagline` is a few words on what the project is, shown under its name. The site's build fails if a field is missing or the screenshot isn't in `public/showcase/`.
