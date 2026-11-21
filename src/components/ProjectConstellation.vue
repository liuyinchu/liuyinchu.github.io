<template>
  <RouterLink
    to="/featured-projects"
    class="project-constellation"
    aria-label="探索星座中的精选项目"
  >
    <svg viewBox="0 0 172 88" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="project-constellation-glow">
          <stop stop-color="#d4f3ff" stop-opacity=".65" />
          <stop offset=".35" stop-color="#abdfff" stop-opacity=".24" />
          <stop offset="1" stop-color="#9fd7ff" stop-opacity="0" />
        </radialGradient>
      </defs>
      <path
        class="project-constellation__lines"
        d="M12 55 44 48 64 22 101 36 131 16 154 23 M101 36 116 66"
        fill="none"
        stroke="currentColor"
        stroke-width=".8"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
      <g fill="url(#project-constellation-glow)">
        <circle cx="64" cy="22" r="9" />
        <circle cx="101" cy="36" r="5" />
        <circle cx="131" cy="16" r="6" />
      </g>
      <circle
        class="project-constellation__ring"
        cx="64" cy="22" r="6.5"
        fill="none" stroke="currentColor" stroke-width=".7"
      />
      <g fill="currentColor">
        <circle cx="12" cy="55" r="1" opacity=".65" />
        <circle cx="44" cy="48" r="1.4" opacity=".87" />
        <circle cx="64" cy="22" r="1.9" />
        <circle cx="101" cy="36" r="1.55" />
        <circle cx="131" cy="16" r="1.4" />
        <circle cx="154" cy="23" r="1" opacity=".72" />
        <circle cx="116" cy="66" r="1.15" opacity=".78" />
        <path class="project-constellation__glint" d="m64 16 .8 5.2L70 22l-5.2.8L64 28l-.8-5.2L58 22l5.2-.8Z" />
      </g>
    </svg>
    <span class="project-constellation__label" aria-hidden="true">精选项目</span>
  </RouterLink>
</template>

<style scoped>
.project-constellation {
  --line-opacity: .25;
  --ring-opacity: 0;
  position: absolute;
  top: clamp(4rem, 15%, 9rem);
  left: 44%;
  display: block;
  width: clamp(8.25rem, 12.5vw, 11.5rem);
  color: #e6f5ff;
  text-decoration: none;
}

.project-constellation svg {
  display: block;
  width: 100%;
  height: auto;
}

.project-constellation__lines { opacity: var(--line-opacity); }
.project-constellation__ring { opacity: var(--ring-opacity); }
.project-constellation__glint { opacity: .7; }

.project-constellation__label {
  position: absolute;
  top: 80%;
  right: 3%;
  color: #eff9ff;
  font-size: .8rem;
  line-height: 1.4;
  letter-spacing: .14em;
  white-space: nowrap;
  text-shadow: 0 1px 4px #041122, 0 0 8px #102336;
  opacity: 0;
}

@media (hover: none), (pointer: coarse) {
  .project-constellation {
    --line-opacity: .44;
    --ring-opacity: .45;
  }
}

.project-constellation:is(:hover, :focus-visible) {
  --line-opacity: .83;
  --ring-opacity: .75;
}

.project-constellation:is(:hover, :focus-visible) .project-constellation__label {
  opacity: 1;
}

.project-constellation:focus-visible {
  outline: 2px solid #d5f2ff;
  outline-offset: 4px;
  border-radius: 4px;
}

@media (max-width: 700px) {
  .project-constellation { left: 38%; }
}

@media (max-height: 520px) and (orientation: landscape) {
  .project-constellation {
    left: auto;
    right: 7%;
    width: 7rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .project-constellation__lines,
  .project-constellation__ring,
  .project-constellation__label {
    transition: opacity .24s ease;
  }

  .project-constellation__glint {
    animation: constellation-glimmer 6.5s ease-in-out infinite;
  }

  @keyframes constellation-glimmer {
    0%, 54%, 100% { opacity: .4; }
    70% { opacity: .97; }
  }
}
</style>
