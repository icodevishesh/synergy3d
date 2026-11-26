'use client';

import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Mail, Phone } from 'lucide-react';

const PAGE_SIZE = 5;

interface SurveyLead {
  _id: string;
  cities: string[];
  travel: string;
  days: string[];
  times: string[];
  length: string;
  formats: string[];
  topics: string[];
  idea: string;
  ceImportance: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  zip: string;
  practice: string;
  role: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  page: string;
  submittedAt: string;
  createdAt: string;
}

interface SurveyResponse {
  data: SurveyLead[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function joinList(v: string[] | undefined) {
  return v && v.length ? v.join(', ') : '—';
}

export default function AdminSurveyPage() {
  const [leads, setLeads] = useState<SurveyLead[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchData = useCallback(async (p: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/survey?page=${p}&limit=${PAGE_SIZE}`);
      if (!res.ok) throw new Error('Failed to fetch survey responses');
      const json: SurveyResponse = await res.json();
      setLeads(json.data);
      setTotal(json.total);
      setTotalPages(json.totalPages);
      setPage(json.page);
    } catch (err: any) {
      toast.error(err.message || 'Error loading survey responses');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const goTo = (p: number) => {
    if (p < 1 || p > totalPages || p === page) return;
    setExpanded(null);
    fetchData(p);
  };

  const fmtDate = (d: string) =>
    d
      ? new Date(d).toLocaleString('en-US', {
          timeZone: 'America/New_York',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Workshop Survey</h1>
          <p className="text-sm text-gray-400 mt-1">
            Dentist event survey responses — {total} total.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500 py-6">Loading…</p>
      ) : leads.length === 0 ? (
        <p className="text-sm text-gray-500 py-6">No survey responses yet.</p>
      ) : (
        <>
          <div className="overflow-x-auto border border-white/8 rounded-xl">
            <table className="w-full text-left border-collapse text-sm text-gray-300">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-gray-400 border-b border-white/8">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Practice</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Cities</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leads.map((l) => (
                  <React.Fragment key={l._id}>
                    <tr className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                        {[l.firstName, l.lastName].filter(Boolean).join(' ') || '—'}
                        {l.role ? (
                          <span className="block text-[11px] font-normal text-gray-500">
                            {l.role}
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3.5 px-4 text-gray-400">{l.practice || '—'}</td>
                      <td className="py-3.5 px-4 text-gray-400 text-xs">
                        {l.email ? (
                          <a
                            href={`mailto:${l.email}`}
                            className="flex items-center gap-1.5 text-blue-glow hover:underline"
                          >
                            <Mail size={12} /> {l.email}
                          </a>
                        ) : null}
                        {l.phone ? (
                          <a
                            href={`tel:${l.phone}`}
                            className="flex items-center gap-1.5 mt-1 hover:underline"
                          >
                            <Phone size={12} /> {l.phone}
                          </a>
                        ) : null}
                        {!l.email && !l.phone ? '—' : null}
                      </td>
                      <td className="py-3.5 px-4 text-gray-400 max-w-[200px]">
                        {joinList(l.cities)}
                      </td>
                      <td className="py-3.5 px-4 text-gray-500 text-xs whitespace-nowrap">
                        {fmtDate(l.submittedAt || l.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() =>
                            setExpanded(expanded === l._id ? null : l._id)
                          }
                          className="text-xs font-semibold text-blue-glow hover:underline cursor-pointer"
                        >
                          {expanded === l._id ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                    {expanded === l._id && (
                      <tr className="bg-white/[0.02]">
                        <td colSpan={6} className="py-4 px-4">
                          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-xs">
                            <Detail label="Willing to travel" value={l.travel} />
                            <Detail label="Zip" value={l.zip} />
                            <Detail label="Preferred days" value={joinList(l.days)} />
                            <Detail label="Preferred times" value={joinList(l.times)} />
                            <Detail label="Event length" value={l.length} />
                            <Detail label="Formats" value={joinList(l.formats)} />
                            <Detail label="Topics" value={joinList(l.topics)} />
                            <Detail label="CE credits importance" value={l.ceImportance} />
                            <Detail label="Their idea / notes" value={l.idea} full />
                            {(l.utmSource || l.utmMedium || l.utmCampaign) && (
                              <Detail
                                label="Attribution"
                                value={[l.utmSource, l.utmMedium, l.utmCampaign]
                                  .filter(Boolean)
                                  .join(' / ')}
                                full
                              />
                            )}
                          </dl>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-6">
            <span className="text-xs text-gray-500">
              Page {page} of {totalPages} · {total} responses
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => goTo(page - 1)}
                disabled={page <= 1}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-white/5 border border-white/8 text-white/75 hover:bg-white/10 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                onClick={() => goTo(page + 1)}
                disabled={page >= totalPages}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-white/5 border border-white/8 text-white/75 hover:bg-white/10 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
  full,
}: {
  label: string;
  value: string;
  full?: boolean;
}) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <dt className="text-gray-500 uppercase tracking-wider text-[10px] mb-0.5">
        {label}
      </dt>
      <dd className="text-gray-200 whitespace-pre-wrap">
        {value && value.trim() !== '' ? value : '—'}
      </dd>
    </div>
  );
}
