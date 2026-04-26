import React from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta';
import { policies } from '../data/policies';

export default function PolicyPage({ policyKey }) {
  const policy = policies[policyKey];

  usePageMeta(
    policy
      ? {
          title: `${policy.title} | Shopva`,
          description: policy.description,
          url: policy.url
        }
      : {
          title: 'Policy Page Not Found | Shopva',
          description: 'The requested policy page could not be found on Shopva.'
        }
  );

  if (!policy) {
    return (
      <section className="page-wrap py-12">
        <div className="card mx-auto max-w-3xl p-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Policy page not found</h1>
          <p className="mt-3 text-sm text-slate-600">
            The requested document is not available right now.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex rounded-xl bg-[#0f8b9d] px-4 py-2 font-semibold text-white"
          >
            Back to home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-wrap py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0f8b9d] via-[#176b87] to-[#0f172a] p-6 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">
            Shopva Policy
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{policy.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-100 sm:text-base">
            {policy.intro}
          </p>
          <p className="mt-4 text-xs font-medium text-white/80">Last updated: {policy.lastUpdated}</p>
        </div>

        <div className="space-y-4">
          {policy.sections.map((section) => (
            <article key={section.heading} className="card rounded-[24px] p-6 sm:p-7">
              <h2 className="text-xl font-bold text-slate-900">{section.heading}</h2>
              <div className="mt-4 space-y-3">
                {section.points.map((point) => (
                  <p key={point} className="text-sm leading-7 text-slate-700 sm:text-[15px]">
                    {point}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="card rounded-[24px] border-[#f3c78b] bg-[#fff8ec] p-5 text-sm leading-6 text-slate-700">
          By continuing to use Shopva, placing an order or completing payment, you acknowledge that you have read and accepted the applicable policies listed above.
        </div>
      </div>
    </section>
  );
}
