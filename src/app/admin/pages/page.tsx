"use client";

import React, { useEffect, useState } from "react";
import { Eye, Globe, Loader2, Save, FileEdit } from "lucide-react";
import { useToast } from "@/components/Providers";
import type { AboutCmsContent, HomeCmsContent } from "@/lib/cms-defaults";

export default function AdminPagesCmsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"home" | "about">("home");
  const [homeDraft, setHomeDraft] = useState<HomeCmsContent | null>(null);
  const [aboutDraft, setAboutDraft] = useState<AboutCmsContent | null>(null);
  const [homeStatus, setHomeStatus] = useState("PUBLISHED");
  const [aboutStatus, setAboutStatus] = useState("PUBLISHED");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch("/api/admin/cms")
      .then((r) => r.json())
      .then((d) => {
        if (d.pages?.home) {
          setHomeDraft(d.pages.home.draftContent);
          setHomeStatus(d.pages.home.status);
        }
        if (d.pages?.about) {
          setAboutDraft(d.pages.about.draftContent);
          setAboutStatus(d.pages.about.status);
        }
      });
  };

  useEffect(() => {
    load();
  }, []);

  const persistCms = async (mode: "DRAFT" | "PUBLISH" | "UNPUBLISH") => {
    setSaving(true);
    try {
      const content = activeTab === "home" ? homeDraft : aboutDraft;
      const res = await fetch("/api/admin/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PAGE",
          slug: activeTab,
          mode,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "CMS Update Failed", description: data.error });
        return;
      }
      toast({
        type: "success",
        title:
          mode === "PUBLISH"
            ? `${activeTab.toUpperCase()} Page Published Live`
            : mode === "UNPUBLISH"
            ? "Reverted to Draft Mode"
            : "Draft Saved",
      });
      load();
    } finally {
      setSaving(false);
    }
  };

  if (!homeDraft || !aboutDraft) {
    return <div className="h-64 animate-pulse rounded-2xl bg-[#121C2A]" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Page Content CMS</h1>
          <p className="text-sm text-[#A1AFC0]">
            Edit Homepage &amp; About page sections with Draft, Preview, Publish, and Unpublish controls.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2 text-xs font-semibold text-white"
          >
            <Eye className="h-4 w-4 text-[#FFB347]" /> {previewOpen ? "Close Preview" : "Preview Draft"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistCms("DRAFT")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#263548] bg-[#121C2A] px-4 py-2 text-xs font-semibold text-white"
          >
            <Save className="h-4 w-4" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistCms("PUBLISH")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
            Publish Live
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistCms("UNPUBLISH")}
            className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-2 text-xs font-semibold text-[#FFB347]"
          >
            Unpublish
          </button>
        </div>
      </div>

      {/* Page Tabs */}
      <div className="flex items-center gap-2 border-b border-[#263548] pb-3">
        {(["home", "about"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-semibold uppercase ${
              activeTab === tab
                ? "bg-[#FF6B2C] text-white"
                : "border border-[#263548] bg-[#121C2A] text-[#A1AFC0]"
            }`}
          >
            <FileEdit className="h-3.5 w-3.5" />
            {tab} Page ({tab === "home" ? homeStatus : aboutStatus})
          </button>
        ))}
      </div>

      {previewOpen && (
        <div className="ignite-card rounded-2xl border-[#FFB347]/40 p-6">
          <p className="font-mono text-xs text-[#FFB347]">LIVE DRAFT PREVIEW ({activeTab.toUpperCase()})</p>
          {activeTab === "home" ? (
            <div className="mt-4 space-y-2">
              <p className="font-mono text-xs text-[#FF6B2C]">{homeDraft.hero.upperLabel}</p>
              <h2 className="font-heading text-2xl font-bold text-white">
                {homeDraft.hero.titleLine1} {homeDraft.hero.titleLine2}
              </h2>
              <p className="text-sm text-[#A1AFC0]">{homeDraft.hero.supportingText}</p>
              <p className="font-mono text-xs text-white">{homeDraft.hero.collegeLabel}</p>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              <h2 className="font-heading text-xl font-bold text-white">{aboutDraft.story.heading}</h2>
              <p className="text-sm text-[#A1AFC0]">{aboutDraft.story.body}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "home" ? (
        <div className="space-y-6">
          <section className="ignite-card space-y-4 rounded-2xl p-6">
            <h2 className="font-heading text-lg font-bold text-white">Hero Section</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#A1AFC0]">Upper Label</label>
                <input
                  value={homeDraft.hero.upperLabel}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, hero: { ...homeDraft.hero, upperLabel: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[#A1AFC0]">Tagline</label>
                <input
                  value={homeDraft.hero.tagline}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, hero: { ...homeDraft.hero, tagline: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[#A1AFC0]">Headline Line 1</label>
                <input
                  value={homeDraft.hero.titleLine1}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, hero: { ...homeDraft.hero, titleLine1: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[#A1AFC0]">Headline Line 2</label>
                <input
                  value={homeDraft.hero.titleLine2}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, hero: { ...homeDraft.hero, titleLine2: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-[#A1AFC0]">Supporting Text</label>
              <textarea
                rows={2}
                value={homeDraft.hero.supportingText}
                onChange={(e) =>
                  setHomeDraft({
                    ...homeDraft,
                    hero: { ...homeDraft.hero, supportingText: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
            </div>
          </section>

          <section className="ignite-card space-y-4 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-white">Community Impact Statistics</h2>
              <label className="flex items-center gap-2 text-xs text-[#FFB347]">
                <input
                  type="checkbox"
                  checked={homeDraft.stats.useLiveDatabaseCounts}
                  onChange={(e) =>
                    setHomeDraft({
                      ...homeDraft,
                      stats: { ...homeDraft.stats, useLiveDatabaseCounts: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#FF6B2C]"
                />
                Use Live Database Record Counts
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {homeDraft.stats.items.map((stat, idx) => (
                <div key={stat.key} className="rounded-xl border border-[#263548] bg-[#080B12] p-3 space-y-2">
                  <input
                    value={stat.label}
                    onChange={(e) => {
                      const items = [...homeDraft.stats.items];
                      items[idx] = { ...stat, label: e.target.value };
                      setHomeDraft({ ...homeDraft, stats: { ...homeDraft.stats, items } });
                    }}
                    className="w-full rounded-lg border border-[#263548] bg-[#121C2A] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="number"
                    value={stat.sampleValue}
                    onChange={(e) => {
                      const items = [...homeDraft.stats.items];
                      items[idx] = { ...stat, sampleValue: Number(e.target.value), isSample: false };
                      setHomeDraft({ ...homeDraft, stats: { ...homeDraft.stats, items } });
                    }}
                    className="w-full rounded-lg border border-[#263548] bg-[#121C2A] px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="ignite-card space-y-4 rounded-2xl p-6">
            <h2 className="font-heading text-lg font-bold text-white">About Story, Mission &amp; Vision</h2>
            <div>
              <label className="text-xs text-[#A1AFC0]">Our Story</label>
              <textarea
                rows={4}
                value={aboutDraft.story.body}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    story: { ...aboutDraft.story, body: e.target.value, isPlaceholder: false },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#A1AFC0]">Our Mission</label>
                <textarea
                  rows={3}
                  value={aboutDraft.mission.body}
                  onChange={(e) =>
                    setAboutDraft({
                      ...aboutDraft,
                      mission: { ...aboutDraft.mission, body: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[#A1AFC0]">Our Vision</label>
                <textarea
                  rows={3}
                  value={aboutDraft.vision.body}
                  onChange={(e) =>
                    setAboutDraft({
                      ...aboutDraft,
                      vision: { ...aboutDraft.vision, body: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </section>

          <section className="ignite-card space-y-4 rounded-2xl p-6">
            <h2 className="font-heading text-lg font-bold text-white">Faculty Coordinator Information</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                value={aboutDraft.facultyCoordinator.name}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    facultyCoordinator: {
                      ...aboutDraft.facultyCoordinator,
                      name: e.target.value,
                      isPlaceholder: false,
                    },
                  })
                }
                placeholder="Faculty Name"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
              <input
                value={aboutDraft.facultyCoordinator.designation}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    facultyCoordinator: { ...aboutDraft.facultyCoordinator, designation: e.target.value },
                  })
                }
                placeholder="Designation"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
              <input
                value={aboutDraft.facultyCoordinator.department}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    facultyCoordinator: { ...aboutDraft.facultyCoordinator, department: e.target.value },
                  })
                }
                placeholder="Department"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={aboutDraft.facultyCoordinator.message}
              onChange={(e) =>
                setAboutDraft({
                  ...aboutDraft,
                  facultyCoordinator: { ...aboutDraft.facultyCoordinator, message: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </section>

          <section className="ignite-card space-y-4 rounded-2xl p-6">
            <h2 className="font-heading text-lg font-bold text-white">About Our College &amp; Principal</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                value={aboutDraft.collegeInfo?.name || ""}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    collegeInfo: { ...aboutDraft.collegeInfo, name: e.target.value },
                  })
                }
                placeholder="College Name"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
              <input
                value={aboutDraft.collegeInfo?.affiliation || ""}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    collegeInfo: { ...aboutDraft.collegeInfo, affiliation: e.target.value },
                  })
                }
                placeholder="Affiliation"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={3}
              value={aboutDraft.collegeInfo?.description || ""}
              onChange={(e) =>
                setAboutDraft({
                  ...aboutDraft,
                  collegeInfo: { ...aboutDraft.collegeInfo, description: e.target.value },
                })
              }
              placeholder="About College description"
              className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                value={aboutDraft.principal?.name || ""}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    principal: { ...aboutDraft.principal, name: e.target.value },
                  })
                }
                placeholder="Principal Name"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
              <input
                value={aboutDraft.principal?.qualifications || ""}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    principal: { ...aboutDraft.principal, qualifications: e.target.value },
                  })
                }
                placeholder="Principal Qualifications"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
              <input
                value={aboutDraft.principal?.email || ""}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    principal: { ...aboutDraft.principal, email: e.target.value },
                  })
                }
                placeholder="Principal Email"
                className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={4}
              value={aboutDraft.principal?.message || ""}
              onChange={(e) =>
                setAboutDraft({
                  ...aboutDraft,
                  principal: { ...aboutDraft.principal, message: e.target.value },
                })
              }
              placeholder="Principal Message"
              className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </section>
        </div>
      )}
    </div>
  );
}
