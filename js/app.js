/* ==========================================================================
   Loomcraft Labels — Client-Side Static Configurator & Cart Engine
   Zero external APIs · Reads ./data/pricing.json and local ./assets/images/
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_CART_KEY = 'cwl_static_cart_v1';
  const STORAGE_PROMO_KEY = 'cwl_static_promo_v1';

  const state = {
    data: null,
    presetSvgCache: {},
    width: 2.25,
    height: 0.75,
    styleId: 'damask_hd',
    foldId: 'end_fold',
    backingId: 'sew_on',
    turnaroundId: 'standard',
    qty: 100,
    groundColorId: 'bone',
    threadColorId: 'charcoal',
    artworkMode: 'preset',
    selectedPresetId: 'kairo',
    uploadedFile: null,
    customNotes: '',
    viewMode: 'gallery',
    activeGalleryIndex: 0,
    cart: [],
    appliedPromo: null,
    lastOrder: null,
  };

  // DOM References
  const el = {
    promoBanner: document.getElementById('promo-banner'),
    openPromoBtn: document.getElementById('open-promo-btn'),
    footerPromoBtn: document.getElementById('footer-promo-btn'),
    dismissBannerBtn: document.getElementById('dismiss-banner-btn'),

    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileNav: document.getElementById('mobile-nav'),

    headerCartCount: document.getElementById('header-cart-count'),
    cartOpenBtn: document.getElementById('cart-open-btn'),
    cartCloseBtn: document.getElementById('cart-close-btn'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartEmptyState: document.getElementById('cart-empty-state'),
    cartEmptyCta: document.getElementById('cart-empty-cta'),
    cartItemsList: document.getElementById('cart-items-list'),
    cartDrawerFooter: document.getElementById('cart-drawer-footer'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartDiscountRow: document.getElementById('cart-discount-row'),
    cartDiscountCode: document.getElementById('cart-discount-code'),
    cartDiscountVal: document.getElementById('cart-discount-val'),
    cartGrandTotal: document.getElementById('cart-grand-total'),

    promoCodeInput: document.getElementById('promo-code-input'),
    applyPromoBtn: document.getElementById('apply-promo-btn'),
    promoFeedback: document.getElementById('promo-feedback'),

    proceedCheckoutBtn: document.getElementById('proceed-checkout-btn'),
    checkoutSimForm: document.getElementById('checkout-sim-form'),
    checkoutName: document.getElementById('checkout-name'),
    checkoutBrand: document.getElementById('checkout-brand'),
    checkoutEmail: document.getElementById('checkout-email'),

    orderConfirmationPanel: document.getElementById('order-confirmation-panel'),
    orderConfId: document.getElementById('order-conf-id'),
    orderConfSummary: document.getElementById('order-conf-summary'),
    downloadSpecBtn: document.getElementById('download-spec-btn'),
    startNewOrderBtn: document.getElementById('start-new-order-btn'),

    promoModalBackdrop: document.getElementById('promo-modal-backdrop'),
    promoModal: document.getElementById('promo-modal'),
    promoModalClose: document.getElementById('promo-modal-close'),
    applyModalPromoBtn: document.getElementById('apply-modal-promo-btn'),

    tabStudioGallery: document.getElementById('tab-studio-gallery'),
    tabLoomPreview: document.getElementById('tab-loom-preview'),
    studioGalleryStage: document.getElementById('studio-gallery-stage'),
    loomSimulatorStage: document.getElementById('loom-simulator-stage'),
    mainGalleryImg: document.getElementById('main-gallery-img'),
    stageCaption: document.getElementById('stage-caption'),
    thumbSimulatorBtn: document.getElementById('thumb-simulator-btn'),

    simWidthLabel: document.getElementById('sim-width-label'),
    simHeightLabel: document.getElementById('sim-height-label'),
    simFoldBadge: document.getElementById('sim-fold-badge'),
    simWeaveBadge: document.getElementById('sim-weave-badge'),
    simLabelCanvas: document.getElementById('sim-label-canvas'),
    simArtworkSlot: document.getElementById('sim-artwork-slot'),
    simActiveSpec: document.getElementById('sim-active-spec'),
    simResetArtworkBtn: document.getElementById('sim-reset-artwork-btn'),

    configForm: document.getElementById('label-config-form'),
    sizePresetList: document.getElementById('size-preset-list'),
    inputWidth: document.getElementById('input-width'),
    inputHeight: document.getElementById('input-height'),
    calcAreaSqin: document.getElementById('calc-area-sqin'),
    calcAreaMm: document.getElementById('calc-area-mm'),
    areaTierReadout: document.getElementById('area-tier-readout'),

    weaveStyleGrid: document.getElementById('weave-style-grid'),
    selectedStyleMeta: document.getElementById('selected-style-meta'),
    foldTypeGrid: document.getElementById('fold-type-grid'),
    selectedFoldMeta: document.getElementById('selected-fold-meta'),
    backingGrid: document.getElementById('backing-grid'),
    selectedBackingMeta: document.getElementById('selected-backing-meta'),
    turnaroundGrid: document.getElementById('turnaround-grid'),

    artworkDropzone: document.getElementById('artwork-dropzone'),
    artworkFileInput: document.getElementById('artwork-file-input'),
    triggerUploadBtn: document.getElementById('trigger-upload-btn'),
    uploadedFileSummary: document.getElementById('uploaded-file-summary'),
    uploadedFilename: document.getElementById('uploaded-filename'),
    uploadedFilesize: document.getElementById('uploaded-filesize'),
    clearUploadBtn: document.getElementById('clear-upload-btn'),
    artworkStatusMeta: document.getElementById('artwork-status-meta'),
    samplePresetGrid: document.getElementById('sample-preset-grid'),
    groundSwatchRow: document.getElementById('ground-swatch-row'),
    groundColorName: document.getElementById('ground-color-name'),
    threadSwatchRow: document.getElementById('thread-swatch-row'),
    threadColorName: document.getElementById('thread-color-name'),
    inputCustomNotes: document.getElementById('input-custom-notes'),

    quantityGrid: document.getElementById('quantity-grid'),
    savingsReadout: document.getElementById('savings-readout'),

    summarySpecLine: document.getElementById('summary-spec-line'),
    summaryUnitPrice: document.getElementById('summary-unit-price'),
    summaryPromoRow: document.getElementById('summary-promo-row'),
    summaryPromoCode: document.getElementById('summary-promo-code'),
    summaryPromoAmount: document.getElementById('summary-promo-amount'),
    summaryTotalPrice: document.getElementById('summary-total-price'),
    ctaQtyLabel: document.getElementById('cta-qty-label'),
    ctaTotalLabel: document.getElementById('cta-total-label'),

    mobileBarQty: document.getElementById('mobile-bar-qty'),
    mobileBarTotal: document.getElementById('mobile-bar-total'),
    mobileAddBtn: document.getElementById('mobile-add-btn'),

    pricingTableHead: document.getElementById('pricing-table-head'),
    pricingTableBody: document.getElementById('pricing-table-body'),
    matrixActiveLabel: document.getElementById('matrix-active-label'),
    relatedProductsGrid: document.getElementById('related-products-grid'),
    toastRegion: document.getElementById('toast-region'),
  };

  /* ------------------------------------------------------------------------
     Helpers & Formatting
     ------------------------------------------------------------------------ */

  function formatMoney(amount) {
    return '$' + amount.toFixed(2);
  }

  function formatUnitPrice(amount) {
    return '$' + amount.toFixed(2);
  }

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function showToast(message) {
    if (!el.toastRegion) return;
    const node = document.createElement('div');
    node.className = 'toast-msg';
    node.textContent = message;
    el.toastRegion.appendChild(node);
    window.setTimeout(function () {
      node.remove();
    }, 2800);
  }

  function saveCartToStorage() {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
      if (state.appliedPromo) {
        window.localStorage.setItem(STORAGE_PROMO_KEY, JSON.stringify(state.appliedPromo));
      } else {
        window.localStorage.removeItem(STORAGE_PROMO_KEY);
      }
    } catch (_err) {
      // Ignore storage errors in private browsing contexts
    }
  }

  function loadCartFromStorage() {
    try {
      const savedCart = window.localStorage.getItem(STORAGE_CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          state.cart = parsed;
        }
      }
      const savedPromo = window.localStorage.getItem(STORAGE_PROMO_KEY);
      if (savedPromo) {
        const parsedPromo = JSON.parse(savedPromo);
        if (parsedPromo && parsedPromo.code) {
          state.appliedPromo = parsedPromo;
        }
      }
    } catch (_err) {
      state.cart = [];
    }
  }

  /* ------------------------------------------------------------------------
     Pricing & Tier Lookup
     ------------------------------------------------------------------------ */

  function getCalculatedArea() {
    return Number((state.width * state.height).toFixed(2));
  }

  function getMatchedAreaTier(areaSqIn) {
    const tiers = state.data.areaTiers;
    for (let i = 0; i < tiers.length; i += 1) {
      if (areaSqIn <= tiers[i].maxAreaSqIn) {
        return tiers[i];
      }
    }
    return tiers[tiers.length - 1];
  }

  function getSelectedOption(list, id) {
    return list.find(function (item) {
      return item.id === id;
    }) || list[0];
  }

  function calculateConfigPricing(overrideQty) {
    const qty = overrideQty || state.qty;
    const areaSqIn = getCalculatedArea();
    const tier = getMatchedAreaTier(areaSqIn);
    const style = getSelectedOption(state.data.weaveStyles, state.styleId);
    const fold = getSelectedOption(state.data.foldTypes, state.foldId);
    const backing = getSelectedOption(state.data.backings, state.backingId);
    const turnaround = getSelectedOption(state.data.turnaround, state.turnaroundId);

    const baseTierTotal = tier.totals[String(qty)] || tier.totals['100'];
    const areaScale = areaSqIn > 6.0 ? areaSqIn / 6.0 : 1.0;

    const styledBase = baseTierTotal * areaScale * style.multiplier;
    const optionAddons = (fold.unitDelta + backing.unitDelta) * qty;
    const subtotal = (styledBase + optionAddons) * turnaround.multiplier;
    const unitPrice = subtotal / qty;

    return {
      qty: qty,
      areaSqIn: areaSqIn,
      tier: tier,
      style: style,
      fold: fold,
      backing: backing,
      turnaround: turnaround,
      subtotal: Number(subtotal.toFixed(2)),
      unitPrice: Number(unitPrice.toFixed(2)),
    };
  }

  /* ------------------------------------------------------------------------
     Artwork Preset SVG Loader (safe DOMParser)
     ------------------------------------------------------------------------ */

  async function preloadPresetSvgs() {
    const presets = state.data.sampleArtworks;
    await Promise.all(
      presets.map(async function (preset) {
        try {
          const res = await fetch(preset.src);
          if (res.ok) {
            state.presetSvgCache[preset.id] = await res.text();
          }
        } catch (_err) {
          // Fallback handled cleanly when rendering
        }
      })
    );
  }

  function renderPresetSvgIntoSlot(preset) {
    el.simArtworkSlot.textContent = '';
    const svgText = state.presetSvgCache[preset.id];
    if (svgText) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const svgEl = doc.querySelector('svg');
      if (svgEl) {
        el.simArtworkSlot.appendChild(document.importNode(svgEl, true));
        return;
      }
    }
    const fallback = document.createElement('div');
    fallback.className = 'woven-uploaded-badge';
    fallback.textContent = preset.name;
    el.simArtworkSlot.appendChild(fallback);
  }

  /* ------------------------------------------------------------------------
     Renderers
     ------------------------------------------------------------------------ */

  function renderSizePresets() {
    el.sizePresetList.textContent = '';
    state.data.sizePresets.forEach(function (preset) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isMatch =
        Math.abs(state.width - preset.width) < 0.01 &&
        Math.abs(state.height - preset.height) < 0.01;
      btn.className = 'preset-size-btn' + (isMatch ? ' is-active' : '');
      btn.textContent = preset.name + ' (' + preset.note + ')';
      btn.addEventListener('click', function () {
        state.width = preset.width;
        state.height = preset.height;
        el.inputWidth.value = preset.width.toFixed(2);
        el.inputHeight.value = preset.height.toFixed(2);
        if (preset.id === 'center_care' || preset.id === 'hem_tab') {
          state.foldId = 'center_fold';
        }
        updateAll();
      });
      el.sizePresetList.appendChild(btn);
    });
  }

  function renderWeaveStyles() {
    el.weaveStyleGrid.textContent = '';
    state.data.weaveStyles.forEach(function (style) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.styleId === style.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.className = 'choice-card' + (isActive ? ' is-active' : '');

      const top = document.createElement('div');
      top.className = 'choice-card__top';

      const name = document.createElement('span');
      name.className = 'choice-card__name';
      name.textContent = style.name;

      const mod = document.createElement('span');
      mod.className = 'choice-card__mod';
      mod.textContent = style.badge;

      const sub = document.createElement('span');
      sub.className = 'choice-card__sub';
      sub.textContent = style.spec;

      top.appendChild(name);
      top.appendChild(mod);
      btn.appendChild(top);
      btn.appendChild(sub);

      btn.addEventListener('click', function () {
        state.styleId = style.id;
        updateAll();
      });

      el.weaveStyleGrid.appendChild(btn);
    });
  }

  function renderFoldTypes() {
    el.foldTypeGrid.textContent = '';
    state.data.foldTypes.forEach(function (fold) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.foldId === fold.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.className = 'fold-card' + (isActive ? ' is-active' : '');
      btn.title = fold.description;

      const img = document.createElement('img');
      img.src = fold.icon;
      img.alt = fold.name + ' diagram';

      const name = document.createElement('span');
      name.className = 'fold-card__name';
      name.textContent = fold.name;

      const delta = document.createElement('span');
      delta.className = 'fold-card__delta tabular-nums';
      delta.textContent = fold.unitDelta > 0 ? '+$' + fold.unitDelta.toFixed(2) + '/ea' : 'Included';

      btn.appendChild(img);
      btn.appendChild(name);
      btn.appendChild(delta);

      btn.addEventListener('click', function () {
        state.foldId = fold.id;
        updateAll();
      });

      el.foldTypeGrid.appendChild(btn);
    });
  }

  function renderBackingsAndTurnaround() {
    el.backingGrid.textContent = '';
    state.data.backings.forEach(function (backing) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.backingId === backing.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.className = 'choice-card' + (isActive ? ' is-active' : '');

      const top = document.createElement('div');
      top.className = 'choice-card__top';

      const name = document.createElement('span');
      name.className = 'choice-card__name';
      name.textContent = backing.name;

      const mod = document.createElement('span');
      mod.className = 'choice-card__mod tabular-nums';
      mod.textContent = backing.unitDelta > 0 ? '+$' + backing.unitDelta.toFixed(2) + '/ea' : 'Included';

      const sub = document.createElement('span');
      sub.className = 'choice-card__sub';
      sub.textContent = backing.detail;

      top.appendChild(name);
      top.appendChild(mod);
      btn.appendChild(top);
      btn.appendChild(sub);

      btn.addEventListener('click', function () {
        state.backingId = backing.id;
        updateAll();
      });

      el.backingGrid.appendChild(btn);
    });

    el.turnaroundGrid.textContent = '';
    state.data.turnaround.forEach(function (turn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.turnaroundId === turn.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.className = 'choice-card' + (isActive ? ' is-active' : '');

      const top = document.createElement('div');
      top.className = 'choice-card__top';

      const name = document.createElement('span');
      name.className = 'choice-card__name';
      name.textContent = turn.name;

      const mod = document.createElement('span');
      mod.className = 'choice-card__mod';
      mod.textContent = turn.multiplier > 1 ? '+25%' : 'Standard';

      const sub = document.createElement('span');
      sub.className = 'choice-card__sub';
      sub.textContent = turn.leadTime;

      top.appendChild(name);
      top.appendChild(mod);
      btn.appendChild(top);
      btn.appendChild(sub);

      btn.addEventListener('click', function () {
        state.turnaroundId = turn.id;
        updateAll();
      });

      el.turnaroundGrid.appendChild(btn);
    });
  }

  function renderSampleArtworkPresets() {
    el.samplePresetGrid.textContent = '';
    state.data.sampleArtworks.forEach(function (preset) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = state.artworkMode === 'preset' && state.selectedPresetId === preset.id;
      btn.className = 'preset-art-btn' + (isActive ? ' is-active' : '');

      const textWrap = document.createElement('div');
      const title = document.createElement('span');
      title.className = 'preset-art-name';
      title.textContent = preset.name;

      const cat = document.createElement('span');
      cat.className = 'preset-art-cat';
      cat.textContent = preset.category;

      textWrap.appendChild(title);
      textWrap.appendChild(cat);
      btn.appendChild(textWrap);

      btn.addEventListener('click', function () {
        state.artworkMode = 'preset';
        state.selectedPresetId = preset.id;
        state.groundColorId = preset.defaultGround;
        state.threadColorId = preset.defaultThread;
        state.uploadedFile = null;
        el.uploadedFileSummary.hidden = true;
        setGalleryViewMode('simulator');
        updateAll();
      });

      el.samplePresetGrid.appendChild(btn);
    });
  }

  function renderColorSwatches() {
    el.groundSwatchRow.textContent = '';
    state.data.groundColors.forEach(function (color) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.groundColorId === color.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.setAttribute('aria-label', color.name);
      btn.title = color.name;
      btn.className = 'swatch-btn' + (isActive ? ' is-active' : '');
      btn.style.backgroundColor = color.hex;

      btn.addEventListener('click', function () {
        state.groundColorId = color.id;
        setGalleryViewMode('simulator');
        updateAll();
      });

      el.groundSwatchRow.appendChild(btn);
    });

    el.threadSwatchRow.textContent = '';
    state.data.threadColors.forEach(function (thread) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.threadColorId === thread.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.setAttribute('aria-label', thread.name);
      btn.title = thread.name;
      btn.className = 'swatch-btn' + (isActive ? ' is-active' : '');
      btn.style.backgroundColor = thread.hex;

      btn.addEventListener('click', function () {
        state.threadColorId = thread.id;
        setGalleryViewMode('simulator');
        updateAll();
      });

      el.threadSwatchRow.appendChild(btn);
    });
  }

  function renderQuantities() {
    el.quantityGrid.textContent = '';
    const base50Pricing = calculateConfigPricing(50);

    state.data.quantities.forEach(function (qty) {
      const pricing = calculateConfigPricing(qty);
      const savingsPct = Math.max(
        0,
        Math.round((1 - pricing.unitPrice / base50Pricing.unitPrice) * 100)
      );

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const isActive = state.qty === qty;
      btn.setAttribute('aria-checked', String(isActive));
      btn.className = 'qty-card' + (isActive ? ' is-active' : '');

      const countEl = document.createElement('span');
      countEl.className = 'qty-card__count tabular-nums';
      countEl.textContent = qty.toLocaleString() + ' pcs';

      const unitEl = document.createElement('span');
      unitEl.className = 'qty-card__unit tabular-nums';
      unitEl.textContent = formatUnitPrice(pricing.unitPrice) + ' / ea';

      btn.appendChild(countEl);
      btn.appendChild(unitEl);

      if (savingsPct > 0) {
        const saveEl = document.createElement('span');
        saveEl.className = 'qty-card__save tabular-nums';
        saveEl.textContent = 'Save ' + savingsPct + '%';
        btn.appendChild(saveEl);
      }

      btn.addEventListener('click', function () {
        state.qty = qty;
        updateAll();
      });

      el.quantityGrid.appendChild(btn);
    });
  }

  function renderPricingMatrix() {
    // Table Header
    el.pricingTableHead.textContent = '';
    const thArea = document.createElement('th');
    thArea.textContent = 'Label Surface Area';
    el.pricingTableHead.appendChild(thArea);

    state.data.quantities.forEach(function (qty) {
      const th = document.createElement('th');
      th.className = 'tabular-nums';
      th.textContent = qty.toLocaleString() + ' pcs';
      el.pricingTableHead.appendChild(th);
    });

    // Table Body
    el.pricingTableBody.textContent = '';
    const activeTier = getMatchedAreaTier(getCalculatedArea());

    state.data.areaTiers.forEach(function (tier) {
      const tr = document.createElement('tr');
      const tdLabel = document.createElement('td');

      const labelSpan = document.createElement('span');
      labelSpan.className = 'tier-row-label';
      labelSpan.textContent = tier.label;

      const descSpan = document.createElement('span');
      descSpan.className = 'tier-row-desc';
      descSpan.textContent = tier.description;

      tdLabel.appendChild(labelSpan);
      tdLabel.appendChild(descSpan);
      tr.appendChild(tdLabel);

      state.data.quantities.forEach(function (qty) {
        const td = document.createElement('td');
        const btn = document.createElement('button');
        btn.type = 'button';
        const isCurrent = activeTier.id === tier.id && state.qty === qty;
        btn.className = 'matrix-cell-btn tabular-nums' + (isCurrent ? ' is-active' : '');

        const total = tier.totals[String(qty)];
        const unit = total / qty;

        const totalSpan = document.createElement('span');
        totalSpan.className = 'matrix-total';
        totalSpan.textContent = formatMoney(total);

        const unitSpan = document.createElement('span');
        unitSpan.className = 'matrix-unit';
        unitSpan.textContent = formatUnitPrice(unit) + '/ea';

        btn.appendChild(totalSpan);
        btn.appendChild(unitSpan);

        btn.addEventListener('click', function () {
          // Apply representative dimensions for that tier + selected qty
          const sampleDims = {
            xs: { w: 1.0, h: 1.0 },
            sm: { w: 2.25, h: 0.75 },
            md: { w: 2.5, h: 1.25 },
            lg: { w: 2.5, h: 2.0 },
          };
          const dims = sampleDims[tier.id] || { w: 2.25, h: 0.75 };
          state.width = dims.w;
          state.height = dims.h;
          el.inputWidth.value = dims.w.toFixed(2);
          el.inputHeight.value = dims.h.toFixed(2);
          state.qty = qty;
          updateAll();
          document.getElementById('configure').scrollIntoView({ behavior: 'smooth' });
          showToast('Applied ' + tier.label + ' · ' + qty + ' pcs to configurator');
        });

        td.appendChild(btn);
        tr.appendChild(td);
      });

      el.pricingTableBody.appendChild(tr);
    });

    el.matrixActiveLabel.textContent = activeTier.label + ' · ' + state.qty.toLocaleString() + ' pcs';
  }

  function renderRelatedProducts() {
    el.relatedProductsGrid.textContent = '';
    state.data.relatedProducts.forEach(function (item) {
      const card = document.createElement('article');
      card.className = 'related-card';

      const media = document.createElement('div');
      media.className = 'related-card__media';
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.alt;
      img.setAttribute('referrerpolicy', 'no-referrer');
      media.appendChild(img);

      const body = document.createElement('div');
      body.className = 'related-card__body';

      const cat = document.createElement('span');
      cat.className = 'related-card__cat';
      cat.textContent = item.category;

      const title = document.createElement('h3');
      title.className = 'related-card__title';
      title.textContent = item.name;

      const price = document.createElement('p');
      price.className = 'related-card__price tabular-nums';
      price.textContent =
        'From ' + formatMoney(item.startingPrice) + ' · ' + item.minQty + ' min qty';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary related-card__btn';
      btn.textContent = 'Load Trim Spec';

      btn.addEventListener('click', function () {
        const cfg = item.presetConfig;
        state.width = cfg.width;
        state.height = cfg.height;
        state.styleId = cfg.styleId;
        state.foldId = cfg.foldId;
        state.qty = cfg.qty;
        el.inputWidth.value = cfg.width.toFixed(2);
        el.inputHeight.value = cfg.height.toFixed(2);
        updateAll();
        document.getElementById('configure').scrollIntoView({ behavior: 'smooth' });
        showToast('Loaded ' + item.name + ' dimensions into configurator');
      });

      body.appendChild(cat);
      body.appendChild(title);
      body.appendChild(price);
      body.appendChild(btn);

      card.appendChild(media);
      card.appendChild(body);
      el.relatedProductsGrid.appendChild(card);
    });
  }

  function renderSimulator() {
    const ground = getSelectedOption(state.data.groundColors, state.groundColorId);
    const thread = getSelectedOption(state.data.threadColors, state.threadColorId);
    const fold = getSelectedOption(state.data.foldTypes, state.foldId);
    const style = getSelectedOption(state.data.weaveStyles, state.styleId);
    const areaSqIn = getCalculatedArea();

    el.simWidthLabel.textContent = state.width.toFixed(2) + '" W';
    el.simHeightLabel.textContent = state.height.toFixed(2) + '" H';
    el.simFoldBadge.textContent = fold.name;
    el.simWeaveBadge.textContent = style.name;
    el.simActiveSpec.textContent =
      areaSqIn.toFixed(2) + ' sq in · ' + ground.name + ' / ' + thread.name;

    // Scale simulated woven label proportions cleanly within workspace
    const maxPxW = 300;
    const maxPxH = 148;
    const ratio = state.width / state.height;
    let drawW = maxPxW;
    let drawH = drawW / ratio;
    if (drawH > maxPxH) {
      drawH = maxPxH;
      drawW = drawH * ratio;
    }
    drawW = Math.max(drawW, 118);
    drawH = Math.max(drawH, 54);

    el.simLabelCanvas.style.width = Math.round(drawW) + 'px';
    el.simLabelCanvas.style.height = Math.round(drawH) + 'px';
    el.simLabelCanvas.style.backgroundColor = ground.hex;
    el.simLabelCanvas.style.borderColor = ground.border;
    el.simLabelCanvas.style.color = thread.hex;
    el.simLabelCanvas.setAttribute('data-fold', fold.id);

    if (state.artworkMode === 'upload' && state.uploadedFile) {
      el.simArtworkSlot.textContent = '';
      if (state.uploadedFile.isImage && state.uploadedFile.dataUrl) {
        const img = document.createElement('img');
        img.src = state.uploadedFile.dataUrl;
        img.alt = 'Uploaded label artwork preview';
        el.simArtworkSlot.appendChild(img);
      } else {
        const box = document.createElement('div');
        box.className = 'woven-uploaded-badge';
        const nameEl = document.createElement('strong');
        nameEl.textContent = state.uploadedFile.name;
        const noteEl = document.createElement('span');
        noteEl.textContent = 'Vector Preflight Ready · ' + state.uploadedFile.sizeLabel;
        box.appendChild(nameEl);
        box.appendChild(noteEl);
        el.simArtworkSlot.appendChild(box);
      }
      el.artworkStatusMeta.textContent = 'Uploaded: ' + state.uploadedFile.name;
    } else {
      const preset = getSelectedOption(state.data.sampleArtworks, state.selectedPresetId);
      renderPresetSvgIntoSlot(preset);
      el.artworkStatusMeta.textContent = 'Preset: ' + preset.name;
    }
  }

  function renderSummary() {
    if (!el.configForm) return;
    const pricing = calculateConfigPricing();
    const widthMm = Math.round(state.width * 25.4);
    const heightMm = Math.round(state.height * 25.4);

    el.calcAreaSqin.textContent = pricing.areaSqIn.toFixed(2);
    el.calcAreaMm.textContent = widthMm + ' × ' + heightMm;
    el.areaTierReadout.textContent =
      pricing.areaSqIn.toFixed(2) + ' sq in · Tier: ' + pricing.tier.label;

    el.selectedStyleMeta.textContent = pricing.style.name;
    el.selectedFoldMeta.textContent = pricing.fold.name + ' (' + pricing.fold.allowance + ')';
    el.selectedBackingMeta.textContent = pricing.backing.name;

    const ground = getSelectedOption(state.data.groundColors, state.groundColorId);
    const thread = getSelectedOption(state.data.threadColors, state.threadColorId);
    el.groundColorName.textContent = ground.name;
    el.threadColorName.textContent = thread.name;

    const base50 = calculateConfigPricing(50);
    const savePct = Math.max(0, Math.round((1 - pricing.unitPrice / base50.unitPrice) * 100));
    el.savingsReadout.textContent =
      savePct > 0 ? 'Save ' + savePct + '% vs 50-pack' : 'Starter 50-pack rate';

    el.summarySpecLine.textContent =
      pricing.qty.toLocaleString() +
      ' × ' +
      pricing.style.name +
      ' · ' +
      pricing.fold.name +
      ' · ' +
      state.width.toFixed(2) +
      '"×' +
      state.height.toFixed(2) +
      '"';

    el.summaryUnitPrice.textContent = formatUnitPrice(pricing.unitPrice) + ' / label';

    let finalTotal = pricing.subtotal;
    if (state.appliedPromo && pricing.qty >= 100) {
      const disc = Number((pricing.subtotal * (state.appliedPromo.discountPercent / 100)).toFixed(2));
      finalTotal = Number((pricing.subtotal - disc).toFixed(2));
      el.summaryPromoRow.hidden = false;
      el.summaryPromoCode.textContent = state.appliedPromo.code;
      el.summaryPromoAmount.textContent = '-' + formatMoney(disc);
    } else {
      el.summaryPromoRow.hidden = true;
    }

    el.summaryTotalPrice.textContent = formatMoney(finalTotal);
    el.ctaQtyLabel.textContent = pricing.qty.toLocaleString();
    el.ctaTotalLabel.textContent = formatMoney(finalTotal);

    el.mobileBarQty.textContent = pricing.qty.toLocaleString() + ' pcs';
    el.mobileBarTotal.textContent = formatMoney(finalTotal);
  }

  function setGalleryViewMode(mode) {
    state.viewMode = mode;
    const isSim = mode === 'simulator';
    el.studioGalleryStage.hidden = isSim;
    el.loomSimulatorStage.hidden = !isSim;

    el.tabStudioGallery.classList.toggle('is-active', !isSim);
    el.tabStudioGallery.setAttribute('aria-selected', String(!isSim));
    el.tabLoomPreview.classList.toggle('is-active', isSim);
    el.tabLoomPreview.setAttribute('aria-selected', String(isSim));

    const thumbs = document.querySelectorAll('.thumb-btn[data-gallery-index]');
    thumbs.forEach(function (t) {
      const idx = Number(t.getAttribute('data-gallery-index'));
      t.classList.toggle('is-active', !isSim && idx === state.activeGalleryIndex);
    });
    el.thumbSimulatorBtn.classList.toggle('is-active', isSim);

    if (isSim) {
      el.stageCaption.textContent = 'Interactive Loom Proof Simulator';
    } else {
      const activeItem = state.data.gallery[state.activeGalleryIndex];
      if (activeItem) {
        el.stageCaption.textContent = activeItem.caption;
      }
    }
  }

  function selectGalleryPhoto(index) {
    state.activeGalleryIndex = index;
    const item = state.data.gallery[index];
    if (item) {
      el.mainGalleryImg.src = item.src;
      el.mainGalleryImg.alt = item.alt;
    }
    setGalleryViewMode('gallery');
  }

  function updateAll() {
    renderSizePresets();
    renderWeaveStyles();
    renderFoldTypes();
    renderBackingsAndTurnaround();
    renderSampleArtworkPresets();
    renderColorSwatches();
    renderQuantities();
    renderPricingMatrix();
    renderSimulator();
    renderSummary();
  }

  /* ------------------------------------------------------------------------
     Cart Drawer & Simulated Checkout
     ------------------------------------------------------------------------ */

  function computeCartTotals() {
    let subtotal = 0;
    let totalLabels = 0;
    state.cart.forEach(function (item) {
      subtotal += item.lineTotal * item.packs;
      totalLabels += item.qty * item.packs;
    });

    subtotal = Number(subtotal.toFixed(2));
    let discount = 0;
    if (state.appliedPromo && totalLabels >= 100) {
      discount = Number((subtotal * (state.appliedPromo.discountPercent / 100)).toFixed(2));
    }

    return {
      subtotal: subtotal,
      discount: discount,
      grandTotal: Number((subtotal - discount).toFixed(2)),
      totalLabels: totalLabels,
      packCount: state.cart.reduce(function (acc, item) {
        return acc + item.packs;
      }, 0),
    };
  }

  function renderCart() {
    const totals = computeCartTotals();
    el.headerCartCount.textContent = String(totals.packCount);

    const hasItems = state.cart.length > 0;
    el.orderConfirmationPanel.hidden = true;
    el.cartEmptyState.hidden = hasItems;
    el.cartItemsList.hidden = !hasItems;
    el.cartDrawerFooter.hidden = !hasItems;

    el.cartItemsList.textContent = '';

    state.cart.forEach(function (item, index) {
      const card = document.createElement('div');
      card.className = 'cart-item';

      const top = document.createElement('div');
      top.className = 'cart-item__top';

      const swatch = document.createElement('div');
      swatch.className = 'cart-item__swatch';
      swatch.style.backgroundColor = item.groundHex;
      swatch.style.color = item.threadHex;
      if (item.artworkPreviewUrl) {
        const img = document.createElement('img');
        img.src = item.artworkPreviewUrl;
        img.alt = item.artworkLabel;
        swatch.appendChild(img);
      } else {
        swatch.textContent = item.artworkLabel.slice(0, 6);
      }

      const info = document.createElement('div');
      info.className = 'cart-item__info';

      const title = document.createElement('h3');
      title.className = 'cart-item__title tabular-nums';
      title.textContent =
        item.qty.toLocaleString() + ' × Custom Woven Labels (' + item.width + '" × ' + item.height + '")';

      const specs = document.createElement('p');
      specs.className = 'cart-item__specs';
      specs.textContent =
        item.styleName +
        ' · ' +
        item.foldName +
        ' · ' +
        item.backingName +
        ' · ' +
        item.groundName +
        ' / ' +
        item.threadName +
        ' · Art: ' +
        item.artworkLabel;

      info.appendChild(title);
      info.appendChild(specs);

      if (item.notes) {
        const noteP = document.createElement('p');
        noteP.className = 'cart-item__specs';
        noteP.textContent = 'Notes: ' + item.notes;
        info.appendChild(noteP);
      }

      top.appendChild(swatch);
      top.appendChild(info);

      const bottom = document.createElement('div');
      bottom.className = 'cart-item__bottom';

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.setAttribute('aria-label', 'Decrease run packs');
      decBtn.textContent = '−';
      decBtn.addEventListener('click', function () {
        if (item.packs > 1) {
          item.packs -= 1;
        } else {
          state.cart.splice(index, 1);
        }
        saveCartToStorage();
        renderCart();
      });

      const countSpan = document.createElement('span');
      countSpan.className = 'tabular-nums';
      countSpan.textContent = item.packs + (item.packs === 1 ? ' run' : ' runs');

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.setAttribute('aria-label', 'Increase run packs');
      incBtn.textContent = '+';
      incBtn.addEventListener('click', function () {
        item.packs += 1;
        saveCartToStorage();
        renderCart();
      });

      stepper.appendChild(decBtn);
      stepper.appendChild(countSpan);
      stepper.appendChild(incBtn);

      const rightWrap = document.createElement('div');
      rightWrap.style.display = 'flex';
      rightWrap.style.alignItems = 'center';
      rightWrap.style.gap = '12px';

      const priceSpan = document.createElement('span');
      priceSpan.className = 'cart-item__price tabular-nums';
      priceSpan.textContent = formatMoney(item.lineTotal * item.packs);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'cart-item__remove';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', function () {
        state.cart.splice(index, 1);
        saveCartToStorage();
        renderCart();
      });

      rightWrap.appendChild(priceSpan);
      rightWrap.appendChild(removeBtn);

      bottom.appendChild(stepper);
      bottom.appendChild(rightWrap);

      card.appendChild(top);
      card.appendChild(bottom);
      el.cartItemsList.appendChild(card);
    });

    el.cartSubtotal.textContent = formatMoney(totals.subtotal);
    if (totals.discount > 0 && state.appliedPromo) {
      el.cartDiscountRow.hidden = false;
      el.cartDiscountCode.textContent = state.appliedPromo.code;
      el.cartDiscountVal.textContent = '-' + formatMoney(totals.discount);
    } else {
      el.cartDiscountRow.hidden = true;
    }
    el.cartGrandTotal.textContent = formatMoney(totals.grandTotal);
  }

  function openCartDrawer() {
    renderCart();
    el.cartBackdrop.hidden = false;
    el.cartDrawer.hidden = false;
    el.cartCloseBtn.focus();
  }

  function closeCartDrawer() {
    el.cartBackdrop.hidden = true;
    el.cartDrawer.hidden = true;
    el.checkoutSimForm.hidden = true;
    el.proceedCheckoutBtn.hidden = false;
  }

  function addCurrentConfigToCart() {
    const pricing = calculateConfigPricing();
    const ground = getSelectedOption(state.data.groundColors, state.groundColorId);
    const thread = getSelectedOption(state.data.threadColors, state.threadColorId);

    let artworkLabel = '';
    let artworkPreviewUrl = '';
    if (state.artworkMode === 'upload' && state.uploadedFile) {
      artworkLabel = state.uploadedFile.name;
      if (state.uploadedFile.isImage && state.uploadedFile.dataUrl) {
        artworkPreviewUrl = state.uploadedFile.dataUrl;
      }
    } else {
      const preset = getSelectedOption(state.data.sampleArtworks, state.selectedPresetId);
      artworkLabel = preset.name;
      artworkPreviewUrl = preset.src;
    }

    state.cart.push({
      id: 'run_' + Date.now(),
      qty: pricing.qty,
      packs: 1,
      width: state.width.toFixed(2),
      height: state.height.toFixed(2),
      styleName: pricing.style.name,
      foldName: pricing.fold.name,
      backingName: pricing.backing.name,
      turnaroundName: pricing.turnaround.name,
      groundName: ground.name,
      groundHex: ground.hex,
      threadName: thread.name,
      threadHex: thread.hex,
      artworkLabel: artworkLabel,
      artworkPreviewUrl: artworkPreviewUrl,
      notes: state.customNotes.trim(),
      lineTotal: pricing.subtotal,
    });

    saveCartToStorage();
    openCartDrawer();
    showToast('Added ' + pricing.qty.toLocaleString() + ' custom woven labels to bag');
  }

  /* ------------------------------------------------------------------------
     Promo Code & Modal Handlers
     ------------------------------------------------------------------------ */

  function applyPromoCode(rawCode) {
    const code = (rawCode || '').trim().toUpperCase();
    const expected = state.data.promo.code.toUpperCase();

    if (!code) {
      el.promoFeedback.textContent = 'Enter a promo code such as ' + expected + '.';
      el.promoFeedback.className = 'promo-feedback is-error';
      return false;
    }

    if (code !== expected) {
      el.promoFeedback.textContent = 'Code "' + code + '" not recognized. Try ' + expected + '.';
      el.promoFeedback.className = 'promo-feedback is-error';
      return false;
    }

    state.appliedPromo = {
      code: expected,
      discountPercent: state.data.promo.discountPercent,
    };
    saveCartToStorage();

    const totals = computeCartTotals();
    if (state.cart.length > 0 && totals.totalLabels < 100) {
      el.promoFeedback.textContent =
        'Code saved — applies automatically once bag reaches 100+ total labels.';
      el.promoFeedback.className = 'promo-feedback';
    } else {
      el.promoFeedback.textContent = expected + ' applied: 15% discount active.';
      el.promoFeedback.className = 'promo-feedback is-success';
    }

    renderCart();
    renderSummary();
    return true;
  }

  function openPromoModal() {
    el.promoModalBackdrop.hidden = false;
    el.promoModal.hidden = false;
    el.promoModalClose.focus();
  }

  function closePromoModal() {
    el.promoModalBackdrop.hidden = true;
    el.promoModal.hidden = true;
  }

  /* ------------------------------------------------------------------------
     File Upload Simulation
     ------------------------------------------------------------------------ */

  function handleSelectedFile(file) {
    if (!file) return;
    const isImage = /\.(png|jpe?g|svg|webp)$/i.test(file.name);

    const applyFileState = function (dataUrl) {
      state.artworkMode = 'upload';
      state.uploadedFile = {
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        isImage: isImage,
        dataUrl: dataUrl || '',
      };
      el.uploadedFilename.textContent = file.name;
      el.uploadedFilesize.textContent = formatFileSize(file.size);
      el.uploadedFileSummary.hidden = false;
      setGalleryViewMode('simulator');
      updateAll();
      showToast('Artwork loaded into live loom preview');
    };

    if (isImage) {
      const reader = new FileReader();
      reader.onload = function (ev) {
        applyFileState(String(ev.target.result || ''));
      };
      reader.readAsDataURL(file);
    } else {
      applyFileState('');
    }
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */

  function bindSharedEvents() {
    // Banner & Promo Modal
    if (el.dismissBannerBtn && el.promoBanner) {
      el.dismissBannerBtn.addEventListener('click', function () {
        el.promoBanner.hidden = true;
      });
    }
    if (el.openPromoBtn) {
      el.openPromoBtn.addEventListener('click', openPromoModal);
    }
    if (el.footerPromoBtn) {
      el.footerPromoBtn.addEventListener('click', openPromoModal);
    }
    if (el.promoModalClose) {
      el.promoModalClose.addEventListener('click', closePromoModal);
    }
    if (el.promoModalBackdrop) {
      el.promoModalBackdrop.addEventListener('click', closePromoModal);
    }
    if (el.applyModalPromoBtn) {
      el.applyModalPromoBtn.addEventListener('click', function () {
        applyPromoCode(state.data.promo.code);
        if (el.promoCodeInput) {
          el.promoCodeInput.value = state.data.promo.code;
        }
        closePromoModal();
        showToast('Promo code ' + state.data.promo.code + ' applied (15% off 100+ labels)');
      });
    }

    // Mobile Menu
    if (el.mobileMenuBtn && el.mobileNav) {
      el.mobileMenuBtn.addEventListener('click', function () {
        const isHidden = el.mobileNav.hidden;
        el.mobileNav.hidden = !isHidden;
        el.mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
      });

      document.querySelectorAll('.mobile-nav__link').forEach(function (link) {
        link.addEventListener('click', function () {
          el.mobileNav.hidden = true;
          el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Cart Drawer Controls
    if (el.cartOpenBtn) el.cartOpenBtn.addEventListener('click', openCartDrawer);
    if (el.cartCloseBtn) el.cartCloseBtn.addEventListener('click', closeCartDrawer);
    if (el.cartBackdrop) el.cartBackdrop.addEventListener('click', closeCartDrawer);
    if (el.cartEmptyCta) el.cartEmptyCta.addEventListener('click', closeCartDrawer);

    if (el.applyPromoBtn && el.promoCodeInput) {
      el.applyPromoBtn.addEventListener('click', function () {
        applyPromoCode(el.promoCodeInput.value);
      });
    }
  }

  function bindConfiguratorEvents() {
    // Gallery Mode & Thumbnails
    el.tabStudioGallery.addEventListener('click', function () {
      setGalleryViewMode('gallery');
    });
    el.tabLoomPreview.addEventListener('click', function () {
      setGalleryViewMode('simulator');
    });
    el.thumbSimulatorBtn.addEventListener('click', function () {
      setGalleryViewMode('simulator');
    });

    document.querySelectorAll('.thumb-btn[data-gallery-index]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-gallery-index'));
        selectGalleryPhoto(idx);
      });
    });

    el.simResetArtworkBtn.addEventListener('click', function () {
      state.artworkMode = 'preset';
      state.selectedPresetId = 'kairo';
      state.groundColorId = 'bone';
      state.threadColorId = 'charcoal';
      state.uploadedFile = null;
      el.uploadedFileSummary.hidden = true;
      el.artworkFileInput.value = '';
      updateAll();
      showToast('Reset preview to KAIRO & CO. preset');
    });

    // Dimension Inputs
    el.inputWidth.addEventListener('input', function () {
      const val = parseFloat(el.inputWidth.value);
      if (!Number.isNaN(val)) {
        state.width = clamp(val, 0.5, 4.0);
        updateAll();
      }
    });

    el.inputHeight.addEventListener('input', function () {
      const val = parseFloat(el.inputHeight.value);
      if (!Number.isNaN(val)) {
        state.height = clamp(val, 0.4, 4.0);
        updateAll();
      }
    });

    el.inputCustomNotes.addEventListener('input', function () {
      state.customNotes = el.inputCustomNotes.value;
    });

    // Artwork Upload
    el.triggerUploadBtn.addEventListener('click', function () {
      el.artworkFileInput.click();
    });

    el.artworkFileInput.addEventListener('change', function () {
      if (el.artworkFileInput.files && el.artworkFileInput.files[0]) {
        handleSelectedFile(el.artworkFileInput.files[0]);
      }
    });

    el.artworkDropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      el.artworkDropzone.classList.add('is-dragover');
    });

    el.artworkDropzone.addEventListener('dragleave', function () {
      el.artworkDropzone.classList.remove('is-dragover');
    });

    el.artworkDropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      el.artworkDropzone.classList.remove('is-dragover');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleSelectedFile(e.dataTransfer.files[0]);
      }
    });

    el.clearUploadBtn.addEventListener('click', function () {
      state.uploadedFile = null;
      state.artworkMode = 'preset';
      el.uploadedFileSummary.hidden = true;
      el.artworkFileInput.value = '';
      updateAll();
    });

    // Form Submit -> Add to Bag
    el.configForm.addEventListener('submit', function (e) {
      e.preventDefault();
      addCurrentConfigToCart();
    });

    if (el.mobileAddBtn) {
      el.mobileAddBtn.addEventListener('click', function () {
        addCurrentConfigToCart();
      });
    }
  }

  function bindContactPageEvents() {
    const contactForm = document.getElementById('contact-inquiry-form');
    if (!contactForm) return;

    const topicButtons = document.querySelectorAll('#contact-topic-grid .choice-card');
    const nameInput = document.getElementById('contact-name');
    const brandInput = document.getElementById('contact-brand');
    const emailInput = document.getElementById('contact-email');
    const volumeSelect = document.getElementById('contact-volume');
    const specInput = document.getElementById('contact-spec');
    const messageInput = document.getElementById('contact-message');
    const errorBox = document.getElementById('contact-form-error');
    const confPanel = document.getElementById('contact-confirmation-panel');
    const confId = document.getElementById('contact-conf-id');
    const confSummary = document.getElementById('contact-conf-summary');
    const downloadBtn = document.getElementById('download-inquiry-btn');
    const newInquiryBtn = document.getElementById('new-inquiry-btn');

    let selectedTopic = 'Custom Label Quote';
    let lastInquiry = null;

    topicButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        topicButtons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-checked', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-checked', 'true');
        selectedTopic = btn.getAttribute('data-topic') || 'Custom Label Quote';
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      errorBox.hidden = true;

      const nameVal = nameInput.value.trim();
      const brandVal = brandInput.value.trim();
      const emailVal = emailInput.value.trim();
      const messageVal = messageInput.value.trim();

      if (!nameVal || !brandVal || !emailVal || !messageVal) {
        errorBox.textContent =
          'Please fill in your name, brand/studio, email address, and project details.';
        errorBox.hidden = false;
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        errorBox.textContent = 'Please enter a valid work email address.';
        errorBox.hidden = false;
        return;
      }

      const ticketId = 'INQ-' + Math.floor(1000 + Math.random() * 9000);
      lastInquiry = {
        ticketId: ticketId,
        submittedAt: new Date().toISOString(),
        topic: selectedTopic,
        name: nameVal,
        brand: brandVal,
        email: emailVal,
        estimatedQuantity: volumeSelect.value,
        targetSpecification: specInput.value.trim() || 'Not specified',
        message: messageVal,
      };

      confId.textContent = 'Ticket #' + ticketId + ' Received';
      confSummary.textContent = '';

      const lines = [
        'Topic: ' + lastInquiry.topic,
        'Contact: ' + lastInquiry.name + ' · ' + lastInquiry.brand + ' (' + lastInquiry.email + ')',
        'Quantity: ' + lastInquiry.estimatedQuantity,
        'Target Spec: ' + lastInquiry.targetSpecification,
      ];

      lines.forEach(function (line, i) {
        const p = document.createElement('p');
        p.style.margin = i === lines.length - 1 ? '0' : '0 0 6px';
        p.textContent = line;
        confSummary.appendChild(p);
      });

      contactForm.hidden = true;
      confPanel.hidden = false;
      showToast('Studio inquiry #' + ticketId + ' logged');
    });

    downloadBtn.addEventListener('click', function () {
      if (!lastInquiry) return;
      const blob = new Blob([JSON.stringify(lastInquiry, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = lastInquiry.ticketId.toLowerCase() + '-inquiry.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    newInquiryBtn.addEventListener('click', function () {
      contactForm.reset();
      errorBox.hidden = true;
      confPanel.hidden = true;
      contactForm.hidden = false;
    });
  }

  function applyPresetFromUrl() {
    if (!el.configForm || !state.data) return;
    const params = new URLSearchParams(window.location.search);
    const presetId = params.get('preset');
    if (!presetId) return;

    const allPresets = (state.data.catalogProducts || []).concat(state.data.relatedProducts || []);
    const match = allPresets.find(function (item) {
      return item.id === presetId;
    });
    if (!match || !match.presetConfig) return;

    const cfg = match.presetConfig;
    if (cfg.width) {
      state.width = cfg.width;
      el.inputWidth.value = cfg.width.toFixed(2);
    }
    if (cfg.height) {
      state.height = cfg.height;
      el.inputHeight.value = cfg.height.toFixed(2);
    }
    if (cfg.styleId) state.styleId = cfg.styleId;
    if (cfg.foldId) state.foldId = cfg.foldId;
    if (cfg.backingId) state.backingId = cfg.backingId;
    if (cfg.qty) state.qty = cfg.qty;
    if (cfg.groundColorId) state.groundColorId = cfg.groundColorId;
    if (cfg.threadColorId) state.threadColorId = cfg.threadColorId;

    setGalleryViewMode('simulator');
    showToast('Loaded ' + match.name + ' into configurator');
  }

  function bindCatalogPageEvents() {
    const grid = document.getElementById('catalog-products-grid');
    if (!grid || !state.data || !Array.isArray(state.data.catalogProducts)) return;

    const filterBtns = document.querySelectorAll('#catalog-filter-tabs [data-filter]');
    const sortSelect = document.getElementById('catalog-sort-select');
    const countLabel = document.getElementById('catalog-count-label');

    let activeFilter = 'all';
    let activeSort = 'featured';

    function renderCatalogGrid() {
      let items = state.data.catalogProducts.slice();

      if (activeFilter !== 'all') {
        items = items.filter(function (item) {
          return item.filterGroup === activeFilter;
        });
      }

      if (activeSort === 'price_asc') {
        items.sort(function (a, b) {
          return a.startingPrice - b.startingPrice;
        });
      } else if (activeSort === 'price_desc') {
        items.sort(function (a, b) {
          return b.startingPrice - a.startingPrice;
        });
      } else if (activeSort === 'name_asc') {
        items.sort(function (a, b) {
          return a.name.localeCompare(b.name);
        });
      }

      if (countLabel) {
        countLabel.textContent =
          items.length + (items.length === 1 ? ' custom format' : ' custom formats');
      }

      grid.textContent = '';

      items.forEach(function (item) {
        const card = document.createElement('article');
        card.className = 'catalog-card';

        const media = document.createElement('div');
        media.className = 'catalog-card__media';
        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.alt;
        img.setAttribute('referrerpolicy', 'no-referrer');
        media.appendChild(img);

        const body = document.createElement('div');
        body.className = 'catalog-card__body';

        const cat = document.createElement('span');
        cat.className = 'catalog-card__cat';
        cat.textContent = item.category;

        const title = document.createElement('h2');
        title.className = 'catalog-card__title';
        title.textContent = item.name;

        const spec = document.createElement('p');
        spec.className = 'catalog-card__spec';
        spec.textContent = item.specSummary;

        const priceRow = document.createElement('div');
        priceRow.className = 'catalog-card__price-row';

        const price = document.createElement('span');
        price.className = 'catalog-card__price tabular-nums';
        price.textContent = 'From ' + formatMoney(item.startingPrice);

        const minQty = document.createElement('span');
        minQty.className = 'catalog-card__min tabular-nums';
        minQty.textContent = item.minQty + ' min qty';

        priceRow.appendChild(price);
        priceRow.appendChild(minQty);

        const actions = document.createElement('div');
        actions.className = 'catalog-card__actions';

        const configLink = document.createElement('a');
        configLink.href = './index.html?preset=' + encodeURIComponent(item.id) + '#configure';
        configLink.className = 'btn-secondary';
        configLink.textContent = 'Configure';

        const quickAddBtn = document.createElement('button');
        quickAddBtn.type = 'button';
        quickAddBtn.className = 'btn-primary-buy';
        quickAddBtn.textContent = 'Quick Add';
        quickAddBtn.addEventListener('click', function () {
          const cfg = item.presetConfig;
          const styleObj = getSelectedOption(state.data.weaveStyles, cfg.styleId);
          const foldObj = getSelectedOption(state.data.foldTypes, cfg.foldId);
          const backingObj = getSelectedOption(state.data.backings, cfg.backingId || 'sew_on');
          const groundObj = getSelectedOption(
            state.data.groundColors,
            cfg.groundColorId || 'bone'
          );
          const threadObj = getSelectedOption(
            state.data.threadColors,
            cfg.threadColorId || 'charcoal'
          );

          state.cart.push({
            id: 'cat_' + item.id + '_' + Date.now(),
            qty: cfg.qty || 100,
            packs: 1,
            width: Number(cfg.width).toFixed(2),
            height: Number(cfg.height).toFixed(2),
            styleName: styleObj.name,
            foldName: foldObj.name,
            backingName: backingObj.name,
            turnaroundName: 'Standard Production',
            groundName: groundObj.name,
            groundHex: groundObj.hex,
            threadName: threadObj.name,
            threadHex: threadObj.hex,
            artworkLabel: item.name,
            artworkPreviewUrl: item.image,
            notes: 'Catalog quick-add: ' + item.specSummary,
            lineTotal: item.startingPrice,
          });

          saveCartToStorage();
          openCartDrawer();
          showToast('Added ' + item.name + ' starter run to bag');
        });

        actions.appendChild(configLink);
        actions.appendChild(quickAddBtn);

        body.appendChild(cat);
        body.appendChild(title);
        body.appendChild(spec);
        body.appendChild(priceRow);
        body.appendChild(actions);

        card.appendChild(media);
        card.appendChild(body);
        grid.appendChild(card);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach(function (b) {
          const isMatch = b === btn;
          b.classList.toggle('is-active', isMatch);
          b.setAttribute('aria-selected', String(isMatch));
        });
        renderCatalogGrid();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        activeSort = sortSelect.value;
        renderCatalogGrid();
      });
    }

    renderCatalogGrid();
  }

  function bindCartAndGlobalEvents() {

    el.proceedCheckoutBtn.addEventListener('click', function () {
      el.proceedCheckoutBtn.hidden = true;
      el.checkoutSimForm.hidden = false;
      el.checkoutName.focus();
    });

    el.checkoutSimForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const totals = computeCartTotals();
      const orderNum = 'CWL-' + Math.floor(1000 + Math.random() * 9000);
      state.lastOrder = {
        orderId: orderNum,
        submittedAt: new Date().toISOString(),
        customer: {
          name: el.checkoutName.value.trim(),
          brand: el.checkoutBrand.value.trim(),
          email: el.checkoutEmail.value.trim(),
        },
        totals: totals,
        items: state.cart.slice(),
      };

      el.cartItemsList.hidden = true;
      el.cartDrawerFooter.hidden = true;
      el.orderConfirmationPanel.hidden = false;
      el.orderConfId.textContent = 'Order #' + orderNum + ' Confirmed';

      el.orderConfSummary.textContent = '';
      const p1 = document.createElement('p');
      p1.style.margin = '0 0 6px';
      p1.textContent =
        'Brand: ' + state.lastOrder.customer.brand + ' (' + state.lastOrder.customer.email + ')';
      const p2 = document.createElement('p');
      p2.style.margin = '0 0 6px';
      p2.textContent =
        'Production Runs: ' +
        totals.packCount +
        ' (' +
        totals.totalLabels.toLocaleString() +
        ' total labels)';
      const p3 = document.createElement('p');
      p3.style.margin = '0';
      p3.style.fontWeight = '700';
      p3.textContent = 'Simulated Total: ' + formatMoney(totals.grandTotal);

      el.orderConfSummary.appendChild(p1);
      el.orderConfSummary.appendChild(p2);
      el.orderConfSummary.appendChild(p3);

      state.cart = [];
      saveCartToStorage();
      el.headerCartCount.textContent = '0';
      showToast('Simulated order #' + orderNum + ' confirmed');
    });

    el.downloadSpecBtn.addEventListener('click', function () {
      if (!state.lastOrder) return;
      const blob = new Blob([JSON.stringify(state.lastOrder, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = state.lastOrder.orderId.toLowerCase() + '-spec.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    el.startNewOrderBtn.addEventListener('click', function () {
      closeCartDrawer();
      el.checkoutSimForm.reset();
    });

    // Global Escape Key for Overlays
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!el.promoModal.hidden) closePromoModal();
        if (!el.cartDrawer.hidden) closeCartDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  async function init() {
    loadCartFromStorage();
    try {
      const response = await fetch('./data/pricing.json');
      if (!response.ok) {
        throw new Error('Failed to load pricing matrix');
      }
      state.data = await response.json();

      bindSharedEvents();
      bindCartAndGlobalEvents();

      if (el.configForm) {
        await preloadPresetSvgs();
        bindConfiguratorEvents();
        applyPresetFromUrl();
        updateAll();
      }
      if (el.relatedProductsGrid) {
        renderRelatedProducts();
      }
      bindCatalogPageEvents();
      bindContactPageEvents();
      renderCart();

      if (state.appliedPromo && el.promoCodeInput) {
        el.promoCodeInput.value = state.appliedPromo.code;
      }
    } catch (err) {
      console.error(err);
      showToast('Unable to load local pricing configuration.');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
