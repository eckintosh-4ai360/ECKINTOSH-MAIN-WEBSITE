import React from 'react';
import { LegalPage } from './LegalPage';

const UPDATED = 'December 29, 2026';

export const PrivacyPolicy: React.FC = () => (
  <LegalPage title="Privacy Policy" updated={UPDATED}>
    <p>
      This policy explains what Eckintosh Technologies ("Eckintosh", "we", "us") collects through
      this website, why, and how it's handled. It covers eckintosh.com and the project planner form
      on it. It does not cover the separate systems we build and deploy for clients (school
      management, POS, e-commerce and the rest) — each of those has its own privacy terms set by the
      organisation that runs it.
    </p>

    <h2>What we collect</h2>
    <ul>
      <li>
        <strong>What you submit.</strong> The project planner ("Start a project") asks for your name,
        phone number, email address and what you're interested in. You can also add your
        organisation, timeline, budget and a message. We record which button you opened the form
        from, so we know what you were looking at. We only receive this when you send the form.
      </li>
      <li>
        <strong>Page views.</strong> We count visits ourselves. For each one we store the page
        address, the website that linked you here (if any) and the time. We don't store your IP
        address or browser details with it, and we don't count your visit if your browser sends a
        "Do Not Track" signal.
      </li>
      <li>
        <strong>Technical logs.</strong> Our hosting provider logs standard request data (IP address,
        browser user agent, timestamps) for security and debugging, the way most web servers do. Our
        own server messages are kept in the same logs and can include the name on an enquiry.
      </li>
      <li>
        <strong>Abuse prevention.</strong> When you send the form, our server holds your IP address
        in memory to limit repeat submissions. It isn't saved to our database. Attempts to sign in to
        our staff admin console are counted against a scrambled version of the IP address, which is
        cleared after a successful sign-in or by a later attempt once 15 minutes have passed.
      </li>
    </ul>
    <p>We do not use advertising pixels, tracking cookies or third-party analytics on this site.</p>

    <h2>How we use it</h2>
    <ul>
      <li>To respond to your enquiry and discuss the project you described.</li>
      <li>To alert our team by email and SMS when an enquiry arrives.</li>
      <li>To keep a record of enquiries in our admin system so nothing gets lost.</li>
      <li>To see which pages get visited, and to operate, secure and improve the site.</li>
    </ul>
    <p>We do not sell your information, and we do not share it with third parties for marketing.</p>

    <h2>Who handles it</h2>
    <p>
      Enquiries can be read by Eckintosh staff, through a password-protected admin console and the
      alerts sent to our team. We rely on these companies to run the site, and some of them process
      data outside Ghana:
    </p>
    <ul>
      <li>
        <strong>Vercel</strong> hosts the site and keeps the technical logs.
      </li>
      <li>
        <strong>Neon</strong> hosts the database that stores enquiries and page views.
      </li>
      <li>
        <strong>Google (Gmail)</strong> delivers our email alerts, which contain everything you
        entered in the form.
      </li>
      <li>
        <strong>mNotify</strong> delivers our SMS alerts, which contain your name, organisation,
        phone number, email address, timeline and what you're interested in.
      </li>
      <li>
        <strong>Google Fonts and Cloudinary</strong> supply the site's lettering and some of its
        images. Your browser loads these from them directly, so they receive your IP address and
        browser details.
      </li>
    </ul>
    <p>
      If you choose to message us on WhatsApp, that conversation is also covered by WhatsApp's own
      privacy policy.
    </p>

    <h2>How long we keep it</h2>
    <p>
      We don't delete enquiries on a fixed schedule. We keep them for as long as we need them to
      respond to you, work with you or keep our business records, and you can ask us to delete yours
      sooner.
    </p>

    <h2>Cookies</h2>
    <p>
      The public site sets no cookies. The admin console sets a single, essential, httpOnly session
      cookie once an authorised staff member logs in — it identifies the session and is not used for
      tracking visitors.
    </p>

    <h2>Your choices</h2>
    <p>
      You can ask us what information we hold about you, ask us to correct it, or ask us to delete it.
      Reach us via WhatsApp at{' '}
      <a href="https://wa.me/233531152121" target="_blank" rel="noopener noreferrer">
        053 115 2121
      </a>{' '}
      or through the project planner form, and we'll action the request. If you're not satisfied with
      how we handle it, you can complain to Ghana's Data Protection Commission.
    </p>

    <h2>Changes to this policy</h2>
    <p>
      If this policy changes materially, we'll update the date at the top of this page. Continued use
      of the site after a change means you accept the updated policy.
    </p>
  </LegalPage>
);

export default PrivacyPolicy;
