<template>
  <div class="global-layout">
    <!-- Header -->
    <header class="header">
      <div class="header-inner">
        <div class="logo">
          <img class="logo-image" src="https://cdn.wristo.io/brands/wristo-logo/svg/wristo-logo-horizontal.svg" alt="Wristo" />
        </div>
        <span class="mobile-brand"><img src="/wristo-mark.svg" alt="" /> Wristo Growth</span>
        <div v-if="hasMerchantRole" class="header-right">
          <!-- <a href="#" class="hide-on-mobile">DOCUMENTATION</a> -->
          <router-link to="/api" v-if="hasMerchantRole" class="hide-on-mobile">API</router-link>
        </div>
        <button class="language-toggle" type="button" :aria-label="t('Switch to English', '切换到中文')" @click="setLocale(locale === 'en' ? 'zh-CN' : 'en')">{{ t('EN', '中文') }}</button>
        <div ref="profileMenu" class="user-profile-dropdown" @keydown.esc="closeMenu">
          <button ref="profileButton" type="button" class="user-avatar-container" :aria-label="t('账号菜单', 'Account menu')" :aria-expanded="isDropdownOpen" @click="toggleDropdown">
            <img :src="userAvatar" class="user-avatar" alt="" />
            <span class="user-profile-name">{{ displayName }}</span>
          </button>
          <div class="dropdown-content" v-if="isDropdownOpen">
            <router-link to="/account/profile" @click="isDropdownOpen = false">{{ t('编辑资料', 'Edit Profile') }}</router-link>
            <!-- <a href="/account/password">Change Password</a> -->
            <a href="#" @click.prevent="handleLogout">{{ t('退出登录', 'Log Out') }}</a>
          </div>
        </div>
      </div>
    </header>
    <!-- Main Content -->
    <main class="main-content">
      <router-view />
    </main>
    <!-- Footer -->
    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-left">
          <img class="footer-mark" src="https://cdn.wristo.io/brands/wristo-logo/svg/wristo-mark.svg" alt="" aria-hidden="true" />
          <span> Wristo 2026</span>
        </div>
        <div class="footer-links">
          <a href="#">{{ t('使用条款', 'Terms of Use') }}</a>
          <a href="#">{{ t('隐私政策', 'Privacy Policy') }}</a>
          <a href="mailto:support@wristo.io">support@wristo.io</a>
        </div>
        <div class="footer-right">
          <span>Wristo</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { t, setLocale, locale } from '@/i18n'
import { useUserStore } from '@/store/user'
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { redirectToSsoLogin } from '@/utils/ssoRedirect'
const userStore = useUserStore()
const defaultAvatar = 'https://cdn.wristo.io/test/avatar/561aae25-41bd-47ab-974e-7231f5a850e8.png'
const userAvatar = computed(() => userStore.userInfo?.avatar || defaultAvatar)
const displayName = computed(() => userStore.userInfo?.nickname || userStore.userInfo?.username || 'Wristo')
const handleLogout = async () => {
  if (await userStore.logout()) redirectToSsoLogin('growth')
}
const hasMerchantRole = computed(() => {
  const roles: any[] = (userStore.userInfo && Array.isArray((userStore.userInfo as any).roles)) ? (userStore.userInfo as any).roles : []
  return roles.some((role: any) => role.roleCode === 'ROLE_MERCHANT')
})

// 下拉菜单控制
const isDropdownOpen = ref(false)
const profileMenu = ref<HTMLElement>()
const profileButton = ref<HTMLButtonElement>()
function closeMenu() {
  isDropdownOpen.value = false
  profileButton.value?.focus()
}
function dismissOutside(event: PointerEvent) {
  if (isDropdownOpen.value && !profileMenu.value?.contains(event.target as Node)) isDropdownOpen.value = false
}
onMounted(() => document.addEventListener('pointerdown', dismissOutside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', dismissOutside))
const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.scss';

/* Global clamps to prevent horizontal overflow */
:global(html, body, #app) {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}
:global(*), :global(*::before), :global(*::after) {
  box-sizing: border-box;
}
:global(img), :global(video) {
  max-width: 100%;
  height: auto;
  display: block;
}
:global(.break-anywhere) {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.global-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: $color-bg;
  width: 100%;
  overflow-x: hidden;
  max-width: 100vw;
}
.header {
  background: $color-bg;
  color: $color-link;
  padding: 0;
}
.header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 32px;
}
.logo {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
}
.logo-image {
  display: block;
  width: 132px;
  height: auto;
}
.header-right {
  display: flex;
  gap: 24px;
  align-items: center;
}
.header-right a, .header-right :deep(a.router-link-active), .header-right :deep(a.router-link-exact-active) {
  color: $color-link;
  font-weight: 500;
  text-decoration: none;
  font-size: 1.1rem;
  transition: color 0.2s;
}
.header-right a:hover, .header-right :deep(a):hover {
  color: $color-success;
}
.main-content {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  padding: 16px 12px 0;
  min-height: 0; /* allow flex item to shrink to avoid pushing footer */
}
.footer {
  background: rgba(255, 255, 255, 0.92);
  border-top: 1px solid rgba(17, 24, 39, 0.08);
  box-shadow: 0 -1px 0 rgba(255, 255, 255, 0.8);
  padding: 14px 0;
  width: 100%;
  position: static; /* rely on flexbox to pin to bottom */
  margin-top: auto;
  padding-bottom: max(14px, env(safe-area-inset-bottom));
  font-size: $font-size-xs;
}
.footer-inner {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 32px;
  font-size: $font-size-sm;
  color: $color-footer-text;
}
.footer-left {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #4b5563;
  font-weight: 600;
}
.footer-mark {
  width: 22px;
  height: 22px;
  padding: 3px;
  border: 1px solid rgba(25, 179, 107, 0.18);
  border-radius: 999px;
  background: #f0fdf7;
}
.footer-links {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.footer-links a {
  min-height: 32px;
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 6px 10px;
  color: #4b5563;
  text-decoration: none;
  transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}
.footer-links a:hover,
.footer-links a:focus-visible {
  background: rgba(25, 179, 107, 0.1);
  color: $color-success;
  outline: none;
  box-shadow: 0 0 0 3px rgba(25, 179, 107, 0.14);
}
.footer-right {
  font-weight: 700;
  color: #374151;
}
.dropdown-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  border-radius: 8px;
  padding: 10px 0;
  position: absolute;
  right: 0;
  top: 60px;
  min-width: 160px;
  z-index: 100;
}
.dropdown-content a {
  width: 100%;
  padding: 10px 24px;
  color: #222;
  text-decoration: none;
  font-size: 1rem;
  transition: background 0.2s, color 0.2s;
  box-sizing: border-box;
  display: block;
}
.dropdown-content a:hover {
  background: #f5f5f5;
  color: #19b36b;
}
.user-profile-dropdown {
  position: relative;
}
.user-avatar-container {
  border: 0;
  background: transparent;
  font: inherit;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
  padding: 4px 10px 4px 4px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s ease, box-shadow 0.2s ease;
}
.user-avatar-container:hover {
  background: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}
.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}
.user-profile-name {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: $color-link;
  font-size: 0.95rem;
  font-weight: 600;
}

/* Mobile responsiveness */
.hide-on-mobile {
  display: inline;
}

@media (max-width: 768px), (max-width: 960px) and (max-height: 500px) and (orientation: landscape) {
  .header-inner {
    height: 56px;
    padding: 0 16px;
  }
  .logo {
    width: 104px;
  }
  .logo-image {
    width: 104px;
  }
  .header-right {
    gap: 12px;
  }
  .user-profile-name {
    display: none;
  }
  .header-right a, .header-right :deep(a) {
    font-size: 0.95rem;
  }
  .hide-on-mobile {
    display: none;
  }
  .footer-inner {
    padding: 0 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .main-content {
    padding: 8px max(12px, env(safe-area-inset-right)) 0 max(12px, env(safe-area-inset-left));
    min-width: 0;
  }
  .header-inner { padding-inline: max(12px, env(safe-area-inset-left)) max(12px, env(safe-area-inset-right)); }
  .user-avatar-container, .header-right a, .dropdown-content a, .footer-links a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  .header-right .hide-on-mobile { display: none; }
  .dropdown-content { top: calc(100% + 6px); }
  .footer {
    position: static; /* prevent jumping on mobile */
    padding: 16px 0;
    padding-bottom: max(16px, env(safe-area-inset-bottom));
  }
  .footer-links {
    justify-content: flex-start;
  }
}
.language-toggle {
  margin-inline: auto 8px;
  min-width: 44px;
  min-height: 44px;
  padding: 8px;
  border: 0;
  background: transparent;
  color: #58616a;
  font-size: 13px;
  cursor: pointer;
}
.language-toggle:hover, .language-toggle:focus-visible {
  color: $color-link;
}
.mobile-brand { display: none; }
@media (max-width: 768px), (max-width: 960px) and (max-height: 500px) and (orientation: landscape) {
  .language-toggle { position: absolute; right: 12px; margin: 0; }
  .header-inner { position: relative; justify-content: center; height: 52px; min-height: 52px; }
  .logo, .header-right, .user-profile-dropdown, .footer { display: none; }
  .mobile-brand { display: inline-flex; align-items: center; gap: 8px; font-size: 19px; font-weight: 650; }
  .mobile-brand img { width: 26px; height: 26px; }
  .main-content { background: white; }
}
</style>
