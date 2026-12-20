'use client';
import CampusPageHeader from '@/components/CampusPageHeader';
import AdminMemberTable from '@/components/admin/AdminMemberTable';

import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import EventTab from "../../../components/eventTab";
import Image from "next/image";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import MemberSelect from "@/components/MemberSelect";
import CoreTeamByEmail from "@/components/admin/CoreTeamByEmail";
import ClubLogoEditor from "@/components/admin/ClubLogoEditor";
import DeleteClubSection from "@/components/admin/DeleteClubSection";
import ClubNameEditor from "@/components/admin/ClubNameEditor";
import ClubHeadsManager from "@/components/admin/ClubHeadsManager";
import ParentClubManager from "@/components/admin/ParentClubManager";

export default function ClubAdminPage() {
  const params = useParams();
  const { clubId } = params;

  const [openMembersModal, setOpenMembersModal] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [clubData, setClubData] = useState<any>({});
  const [instagram, setInstagramLink] = useState('');
  const [linkedin, setLinkedinLink] = useState('');
  const [twitter, setTwitterLink] = useState('');
  const [coremember1, setCoreMember1] = useState('');
  const [coremember2, setCoreMember2] = useState('');
  const [coremember3, setCoreMember3] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [wings, setWings] = useState<any[]>([]);
  const [event, setEvent] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [token, setToken] = useState('');
  // Which admin action is running (one at a time): disables buttons, shows a spinner.
  const [busy, setBusy] = useState<string | null>(null);
  const runAction = async (key: string, action: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  };
  const spinner = (key: string) =>
    busy === key ? <Loader2 className="w-4 h-4 animate-spin inline mr-2 align-[-2px]" /> : null;
  const navigate = useRouter();
  const [openCriteriaModal, setOpenCriteriaModal] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tok = localStorage.getItem('token');
      if (tok) setToken(tok);
      else {
        toast('Login required', { id: 'login-required',
          action: {
            label: 'Sign in',
            onClick: () => navigate.push('/auth/signin'),
          },
        });
        return;
      }

      if (sessionStorage.getItem('activeSession') != 'true') {
        toast('Login required', { id: 'login-required',
          action: {
            label: 'Sign in',
            onClick: () => navigate.push('/auth/signin'),
          },
        });
        return;
      }
    }
  }, [navigate]);

  useEffect(() => setIsClient(true), []);

  // `silent` refetches without the full-page loading state (keeps open panels mounted).
  const fetchClubData = useCallback(async (silent = false) => {
    if (!clubId || !isClient || !token) return;
    try {
      if (!silent) setLoading(true);
      const fetch = await axios.get<any>(`/api/v1/clubs/${clubId}`, {
        headers: { authorization: `Bearer ${token}` }
      });
      setEvent(fetch.data.club.events);
      setClubData(fetch.data.club);
      setCoreMember1(fetch.data.club.coremember1);
      setCoreMember2(fetch.data.club.coremember2);
      setCoreMember3(fetch.data.club.coremember3);
      setInstagramLink(fetch.data.club.instagram);
      setLinkedinLink(fetch.data.club.linkedin);
      setTwitterLink(fetch.data.club.twitter);
    } catch {
      toast.error('Error fetching club data');
    } finally {
      setLoading(false);
    }
  }, [clubId, isClient, token]);

  const updateClubLinks = async () => {
    try {
      const res = await axios.put<any>(
        `/api/v2/admin/updateClubLinks/${clubId}`,
        { instagram, twitter, linkedin },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast(res.data.msg);
    } catch {
      toast.error('Error updating club links');
    }
  };

  const addCoreMembers = async () => {
    try {
      const res = await axios.post<any>(
        `/api/v2/admin/addCoreMembers/${clubId}`,
        { coremember1, coremember2, coremember3 },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast(res.data.msg);
      await fetchClubData(true);
    } catch (err: any) {
      const missing: string[] | undefined = err?.response?.data?.missingMembers;
      toast.error(
        missing?.length
          ? `Not on Zynvo yet: ${missing.join(', ')}`
          : err?.response?.data?.msg ?? 'Error adding core members'
      );
    }
  };

  // Search everyone on Zynvo (signed-in search returns emails), not just club members.
  const searchPeople = useCallback(async (query: string): Promise<any[]> => {
    if (!token || !query.trim()) return [];
    try {
      const res = await fetch(`/api/v1/user/SearchUser?name=${encodeURIComponent(query.trim())}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { users?: unknown; resp?: unknown };
      return Array.isArray(data?.users) ? data.users : [];
    } catch {
      return [];
    }
  }, [token]);

  const addWings = async () => {
    try {
      const res = await axios.put<any>(
        `/api/v2/admin/addWings/${clubId}`,
        { wings },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast(res.data.msg);
    } catch {
      toast.error('Error adding wings');
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      const res = await axios.post<any>(
        `/api/v2/admin/removeMember/${clubId}`,
        { member: memberId },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast(res.data.msg);
    } catch {
      toast.error('Error removing member');
    }
  };

  const transferOwnership = async () => {
    try {
      const res = await axios.put<any>(
        `/api/v2/admin/transferOwnership/${clubId}`,
        { newOwnerEmail },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast(res.data.msg);
      await fetchClubData(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Error transferring ownership');
    }
  };

  // Removes only the member in this slot (it used to send all three slots and
  // remove the whole core team).
  const removeCoreMember = async (email: string) => {
    try {
      const res = await axios.post<any>(
        `/api/v2/admin/removeCoremembers/${clubId}`,
        { coremember1: email },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast(res.data.msg);
      await fetchClubData(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Error removing core member');
    }
  };

  const slotEmail = (v: unknown): string =>
    typeof v === 'string' && v.trim() && v.trim().toLowerCase() !== 'none' ? v.trim() : '';

  useEffect(() => {
    if (!isClient || !token || !clubId) return;
    fetchClubData();
  }, [fetchClubData, isClient, token, clubId]);

  if (loading) return <div className="p-6 text-yellow-400">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-zinc-200 px-4 py-8 sm:px-8">
      <div className="max-w-3xl mx-auto space-y-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate.back()}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-zinc-900 border border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300 transition-all"
            title="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <CampusPageHeader eyebrow="Organizer workspace" title="Behind the campus moments." description="Manage your club, people, and programmes." className="mb-0 flex-1" />
        </div>

        {clubData && clubData.name && (
          <div className="space-y-10">
            <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
              <ClubNameEditor
                clubId={String(clubId)}
                clubName={clubData.name}
                token={token}
                onUpdated={(name) => setClubData((prev: any) => ({ ...prev, name }))}
              />
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-2xl font-semibold text-yellow-300">{clubData.name}</h2>
                <Button
                  onClick={() => setOpenCriteriaModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-400/40 text-yellow-300 text-xs hover:bg-yellow-500/20 transition-colors"
                  title="View membership criteria"
                >
                  Membership Criteria
                </Button>
              </div>
              <div className="mb-6 pb-6 border-b border-yellow-400/20">
                <h3 className="text-sm tracking-wide text-yellow-300/80 mb-3">Club Logo</h3>
                <ClubLogoEditor
                  clubId={String(clubId)}
                  clubName={clubData.name}
                  token={token}
                  currentLogo={clubData.profilePicUrl}
                  onUpdated={(url) => setClubData((prev: any) => ({ ...prev, profilePicUrl: url }))}
                />
              </div>
              <div className="space-y-4">
                {['instagram', 'twitter', 'linkedin'].map((social) => (
                  <div key={social}>
                    <h3 className="capitalize text-sm tracking-wide text-yellow-300/80">
                      {social}
                    </h3>
                    <input
                      className="w-full mt-1 bg-black text-yellow-400 border border-yellow-500/40 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-yellow-400/60"
                      placeholder={`New ${social} link`}
                      onChange={(e) =>
                        social === 'instagram'
                          ? setInstagramLink(e.target.value)
                          : social === 'twitter'
                          ? setTwitterLink(e.target.value)
                          : setLinkedinLink(e.target.value)
                      }
                    />
                  </div>
                ))}
                <button
                  onClick={() => runAction('links', updateClubLinks)}
                  disabled={!!busy}
                  className="mt-3 bg-yellow-400 text-black font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {spinner('links')}{busy === 'links' ? 'Updating…' : 'Update Links'}
                </button>
              </div>
            </section>

            {openCriteriaModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center">
                <div className="absolute inset-0 bg-black/70" onClick={() => setOpenCriteriaModal(false)}></div>
                <div className="relative z-10 w-full max-w-lg mx-4 bg-zinc-950 border border-yellow-400/30 rounded-2xl p-6 text-yellow-300 shadow-[0_0_30px_rgba(255,215,0,0.08)]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-semibold">Membership Criteria</h3>
                    <button
                      onClick={() => setOpenCriteriaModal(false)}
                      className="text-sm text-yellow-400/80 hover:text-yellow-300"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-80 overflow-auto pr-1 text-yellow-200/90 leading-relaxed whitespace-pre-wrap">
                    {clubData?.requirements?.trim() ? clubData.requirements : 'No membership criteria provided.'}
                  </div>
                </div>
              </div>
            )}

            <ClubHeadsManager
              clubId={String(clubId)}
              token={token}
              members={clubData.members ?? []}
              onSearch={searchPeople}
            />

            <ParentClubManager
              clubId={String(clubId)}
              clubName={clubData.name}
              collegeName={clubData.collegeName ?? ''}
              token={token}
            />

            <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
              <h2 className="text-xl font-semibold mb-4 text-yellow-300">Core Members</h2>
              {[1, 2, 3].map((num) => {
                const currentValue = num === 1 ? coremember1 : num === 2 ? coremember2 : coremember3;
                const setter = num === 1 ? setCoreMember1 : num === 2 ? setCoreMember2 : setCoreMember3;
                const saved = slotEmail(clubData[`coremember${num}`]);
                const busyKey = `core-remove:${num}`;
                return (
                  <div key={num} className="flex flex-col gap-2 border-b border-yellow-400/20 pb-4 mb-4">
                    <span>
                      Core Member {num}:{" "}
                      <span className="text-yellow-200">{saved || '—'}</span>
                    </span>
                    <MemberSelect
                      members={clubData.members ?? []}
                      value={slotEmail(currentValue)}
                      onChange={setter}
                      onSearch={searchPeople}
                      placeholder="Search anyone on Zynvo"
                    />
                    {saved && (
                      <button
                        onClick={() => runAction(busyKey, () => removeCoreMember(saved))}
                        disabled={!!busy}
                        className="text-xs text-red-400 hover:text-red-300 w-fit disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {busy === busyKey ? 'Removing…' : 'Remove'}
                      </button>
                    )}
                  </div>
                );
              })}
              <button
                onClick={() => runAction('core-add', addCoreMembers)}
                disabled={!!busy}
                className="bg-yellow-400 text-black px-4 py-2 rounded-lg hover:bg-yellow-300 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {spinner('core-add')}{busy === 'core-add' ? 'Saving…' : 'Add Core Members'}
              </button>
              <div className="mt-6 pt-4 border-t border-yellow-400/20">
                <CoreTeamByEmail
                  clubId={String(clubId)}
                  token={token}
                  onChanged={() => fetchClubData(true)}
                />
              </div>
            </section>

            <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
              <h2 className="text-xl font-semibold mb-3 text-yellow-300">Wings</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add Wing"
                  className="flex-1 bg-black border border-yellow-500/40 text-yellow-400 p-2 rounded-lg"
                  onChange={(e) => setWings([...wings, e.target.value])}
                />
                <button
                  className="bg-yellow-400 text-black px-4 py-2 rounded-lg hover:bg-yellow-300 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                  onClick={() => runAction('wings', addWings)}
                  disabled={!!busy}
                >
                  {spinner('wings')}{busy === 'wings' ? 'Adding…' : 'Add'}
                </button>
              </div>
            </section>

            <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
              <button
                onClick={() => setOpenMembersModal(true)}
                className="bg-yellow-400 text-black px-4 py-2 rounded-lg hover:bg-yellow-300 font-semibold"
              >
                View Members
              </button>

              {openMembersModal && (
                <div className="mt-6 border-t border-yellow-400/20 pt-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-yellow-300">Members</h2>
                    <button
                      onClick={() => setOpenMembersModal(false)}
                      className="text-sm text-yellow-400/80 hover:text-yellow-300"
                    >
                      Close
                    </button>
                  </div>

                  <AdminMemberTable members={clubData.members ?? []} busy={busy} onRemove={(id) => void runAction(`member:${id}`, () => removeMember(id))} />
                </div>
              )}
            </section>

            <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
              <h2 className="text-xl font-semibold mb-1 text-yellow-300">Transfer Ownership</h2>
              <p className="text-sm text-zinc-400 mb-3">Only the founder can do this. The founder&apos;s head seat and title move to the new owner.</p>
              <input
                type="text"
                placeholder="New Owner Email"
                className="w-full bg-black border border-yellow-500/40 text-yellow-400 p-2 rounded-lg mb-3"
                onChange={(e) => setNewOwnerEmail(e.target.value)}
              />
              <button
                onClick={() => runAction('transfer', transferOwnership)}
                disabled={!!busy}
                className="bg-yellow-400 text-black px-4 py-2 rounded-lg hover:bg-yellow-300 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {spinner('transfer')}{busy === 'transfer' ? 'Transferring…' : 'Transfer'}
              </button>
            </section>

            <DeleteClubSection clubId={String(clubId)} clubName={clubData.name} token={token} />
          </div>
        )}

        <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
          <EventTab events={event} token={token} />
        </div>
      </div>
    </div>
  );
}
