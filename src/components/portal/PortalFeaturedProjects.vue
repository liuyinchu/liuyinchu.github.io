<script setup>
import projects from '../../data/featured-projects.json'
import ProjectLink from '../featured/ProjectLink.vue'
</script>

<template>
  <div class="project-directory">
    <div class="directory-tools">
      <span>{{ projects.length }} 个项目</span>
      <ProjectLink class="print-shop-link" to="/featured-projects">进入印刷所</ProjectLink>
    </div>
    <ul class="project-list" aria-label="精选项目">
      <li v-for="project in projects" :key="project.id">
        <ProjectLink
          class="project-row"
          :to="project.homepage"
          :style="{ '--project-ink': project.ink }"
        >
          <span class="ink-mark" aria-hidden="true"></span>
          <span class="project-copy">
            <strong>{{ project.name }}</strong>
            <span>{{ project.description }}</span>
          </span>
          <img class="row-chevron" src="/portal-icons/chevron-right.svg" alt="">
        </ProjectLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.project-directory {
  align-self: start;
  min-width: 0;
  color: var(--portal-text-primary);
}

.directory-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 7px 8px;
  color: var(--portal-text-secondary);
  font-size: 13px;
}

.print-shop-link {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding-inline: 6px;
  border-radius: 5px;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.project-list {
  margin: 0;
  padding: 0;
  border: 1px solid var(--portal-hairline);
  border-radius: var(--portal-radius-control);
  background: rgba(12, 18, 27, 0.2);
  list-style: none;
}

.project-list li + li {
  border-top: 1px solid var(--portal-hairline);
}

.project-row {
  display: grid;
  grid-template-columns: 5px minmax(0, 1fr) 14px;
  align-items: center;
  box-sizing: border-box;
  gap: 12px;
  min-height: 56px;
  padding: 11px 12px;
  color: inherit;
  text-decoration: none;
}

.project-list li:first-child .project-row {
  border-radius: var(--portal-radius-control) var(--portal-radius-control) 0 0;
}

.project-list li:last-child .project-row {
  border-bottom-right-radius: var(--portal-radius-control);
  border-bottom-left-radius: var(--portal-radius-control);
}

.project-row:hover,
.print-shop-link:hover {
  background: var(--lg-control-hover);
}

.project-row:focus-visible,
.print-shop-link:focus-visible {
  outline: 2px solid var(--portal-text-accent);
  outline-offset: -2px;
}

.ink-mark {
  width: 5px;
  height: 24px;
  border-radius: 2px;
  background: var(--project-ink, var(--portal-text-accent));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}

.project-copy {
  display: grid;
  gap: 3px;
  overflow-wrap: anywhere;
}

.project-copy strong {
  font-size: 15px;
  font-weight: var(--portal-fw-semibold);
  line-height: 1.4;
}

.project-copy > span {
  color: var(--portal-text-secondary);
  font-size: 13px;
  line-height: 1.5;
}

.row-chevron {
  width: 14px;
  height: 14px;
  opacity: 0.7;
  filter: invert(1);
}

@media (pointer: coarse) {
  .print-shop-link {
    min-height: 44px;
  }
}
</style>
