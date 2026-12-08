/* =========================================
   六、自定义应用图标
========================================= */

function applyThemeIcons(iconsObj) {
  iconsObj = iconsObj || {};

  defaultApps.forEach(app => {
    const deskIcon = document.getElementById(`desk-icon-${app.id}`);
    const editIcon = document.getElementById(`edit-icon-${app.id}`);

    if (iconsObj[app.id]) {
      const imgHtml = `
        <img
          src="${iconsObj[app.id]}"
          style="width:100%;height:100%;object-fit:cover;border-radius:inherit;"
        >
      `;

      if (deskIcon) {
        deskIcon.innerHTML = imgHtml;
        deskIcon.style.background = 'transparent';
      }

      if (editIcon) {
        editIcon.innerHTML = imgHtml;
        editIcon.style.background = 'transparent';
      }
    } else {
      if (deskIcon) {
        deskIcon.innerHTML = app.svg;
        deskIcon.className = `icon ${app.bg}`;
        deskIcon.style.background = '';
      }

      if (editIcon) {
        editIcon.innerHTML = app.svg;
        editIcon.className = `icon-preview ${app.bg}`;
        editIcon.style.background = '';
      }
    }
  });

  // 图标更新后重新应用用户设置的图标颜色
  const iconColor =
    localStorage.getItem('theme_icon_color') ||
    GLOBAL_THEME_DEFAULTS.iconColor;

  applyDesktopIconColor(iconColor);
}


function uploadThemeIcon(appId, event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!defaultApps.some(app => app.id === appId)) {
    alert('找不到对应的应用图标。');
    event.target.value = '';
    return;
  }

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件。');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = 120;
      canvas.height = 120;

      ctx.drawImage(img, 0, 0, 120, 120);

      const base64 = canvas.toDataURL('image/png', 0.9);

      try {
        const icons = JSON.parse(
          localStorage.getItem('theme_icons') || '{}'
        );

        icons[appId] = base64;

        localStorage.setItem('theme_icons', JSON.stringify(icons));

        applyThemeIcons(icons);
      } catch (err) {
        console.error('图标保存失败', err);
        alert('图标存储失败，可能是浏览器存储空间不足。');
      }
    };

    img.onerror = () => alert('图片读取失败，请换一张图片。');
    img.src = e.target.result;
  };

  reader.onerror = () => alert('图片文件读取失败。');
  reader.readAsDataURL(file);
  event.target.value = '';
}


function resetThemeIcons() {
  if (!confirm('确定要恢复所有应用的默认图标吗？')) {
    return;
  }

  localStorage.removeItem('theme_icons');
  applyThemeIcons({});
}


/* =========================================
   七、全局美化设置
========================================= */

const GLOBAL_THEME_DEFAULTS = {
  clockColor: '#FFFFFF',
  iconColor: '#FFFFFF',
  showAppNames: true
};


function loadGlobalAppearance() {
  const clockColor =
    localStorage.getItem('theme_clock_color') ||
    GLOBAL_THEME_DEFAULTS.clockColor;

  const iconColor =
    localStorage.getItem('theme_icon_color') ||
    GLOBAL_THEME_DEFAULTS.iconColor;

  const showAppNames =
    localStorage.getItem('theme_show_app_names') !== 'false';

  applyLockClockColor(clockColor);
  applyDesktopIconColor(iconColor);
  applyAppNameVisibility(showAppNames);

  const clockPicker = document.getElementById('lockClockColorPicker');
  const iconPicker = document.getElementById('desktopIconColorPicker');
  const nameToggle = document.getElementById('appNameToggle');

  if (clockPicker) clockPicker.value = clockColor;
  if (iconPicker) iconPicker.value = iconColor;
  if (nameToggle) nameToggle.checked = showAppNames;
}


/* =========================================
   八、锁屏时钟颜色
========================================= */

function applyLockClockColor(color) {
  if (!color) return;

  document.documentElement.style.setProperty(
    '--lock-clock-color',
    color
  );

  // 实际锁屏时间元素 ID 是 lsTime
  const clock = document.getElementById('lsTime');

  if (clock) {
    clock.style.setProperty('color', color, 'important');
  }
}


function updateLockClockColor(color) {
  if (!color) return;

  localStorage.setItem('theme_clock_color', color);
  applyLockClockColor(color);
}



/* =========================================
   九、桌面图标颜色
   App 名称颜色自动跟随
========================================= */

function applyDesktopIconColor(color) {
  if (!color) return;

  document.documentElement.style.setProperty(
    '--desktop-icon-color',
    color
  );

  document.documentElement.style.setProperty(
    '--desktop-app-name-color',
    color
  );

  // 只修改默认 SVG 图标的线条颜色
  // 用户上传的图片不受影响
  document.querySelectorAll('#desktop .app-icon .icon').forEach(icon => {
    if (icon.querySelector('img')) return;

    icon.querySelectorAll('svg').forEach(svg => {
      svg.style.setProperty('stroke', color, 'important');
      svg.style.setProperty('color', color, 'important');
    });
  });

  // 同步修改 App 名称颜色
  applyDesktopAppNameColor(color);
}


function applyDesktopAppNameColor(color) {
  document.querySelectorAll('#desktop .app-icon .label').forEach(label => {
    label.style.setProperty('color', color, 'important');
  });
}


function updateDesktopIconColor(color) {
  if (!color) return;

  localStorage.setItem('theme_icon_color', color);
  applyDesktopIconColor(color);
}


/* =========================================
   十、App 名称显示 / 隐藏
========================================= */

function applyAppNameVisibility(show) {
  const desktop = document.getElementById('desktop');

  if (desktop) {
    desktop.classList.toggle('hide-app-names', !show);
    desktop.dataset.appNamesHidden = show ? 'false' : 'true';
  }

  // 只控制桌面 App 名称
  document.querySelectorAll('#desktop .app-icon .label').forEach(label => {
    label.style.setProperty(
      'display',
      show ? '' : 'none',
      show ? '' : 'important'
    );
  });

  const toggle = document.getElementById('appNameToggle');

  if (toggle) {
    toggle.checked = show;
  }
}


function updateAppNameVisibility(show) {
  const enabled = Boolean(show);

  localStorage.setItem(
    'theme_show_app_names',
    enabled ? 'true' : 'false'
  );

  applyAppNameVisibility(enabled);
}


/* =========================================
   十一、恢复全局美化默认设置
========================================= */

function resetGlobalAppearance() {
  if (!confirm('确定恢复全局美化的默认设置吗？')) {
    return;
  }

  localStorage.removeItem('theme_clock_color');
  localStorage.removeItem('theme_icon_color');
  localStorage.removeItem('theme_show_app_names');

  loadGlobalAppearance();
}


/* =========================================
   十二、启动主题
========================================= */

// 当前脚本在页面底部加载时，DOM 已经存在。
// 等待页面结构准备好后加载保存的主题。
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
  }, { once: true });
} else {
  loadTheme();
}
