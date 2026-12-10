import React from 'react';
import Head from '@docusaurus/Head';
import ApiDoc from '@theme-original/ApiDoc';

// Wraps the Redocusaurus page behind /openapi-api and /openapi-api-v*.
// These full-width pages repeat the API reference: /static/openapi shows the
// current release, and the others show older or unreleased versions. They stay
// online for readers, but carry noindex, like the older and unreleased docs.
export default function ApiDocWrapper(props) {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <ApiDoc {...props} />
    </>
  );
}
