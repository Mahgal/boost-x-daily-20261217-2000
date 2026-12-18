# Build notes

- Competition opened 2026-12-17T20:00:00Z; this repository and its
  session were created after opening, on 2026-12-18 (Asia/Shanghai).
- Pool floor: 2130763312912814529, re-verified unchanged in the kit.
  The pool was re-listed from the @makefunai profile on 2026-12-18;
  the newest posts carried far fewer likes than the four selected, so
  the highest-exposure four were kept.
- Play codes were fetched from the official kit before posting and
  written only into the posts themselves.
- Drafts were checked against the twenty entry posts of the previous
  five fields (20261212-20261216): no exact duplicate, maximum
  word-set Jaccard 0.31 after stripping links, mentions and codes.
- Posts were made from the laptop browser under a single-task lock;
  each answered pool post showed a filled pink heart before quoting.
- Every post was read back through FxTwitter's public read: author,
  quoted pool id, bounty link, tag and play code all verified.
- `main.ts` was written fresh in this session. Local double run:
  both outputs byte-identical to `POSTS.json`
  (sha256 6fdd14bff976a00fc983aef75aebbedef27d13f4094057c7bad40078b1439b5e).
