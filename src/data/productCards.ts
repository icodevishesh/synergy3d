// Card summaries shared by the homepage and the Lab Services page.
// Names and categories come from PRODUCTS in ./products.
import imgZirconia from '@/app/assets/products/zirconia-crown.png';
import imgAllOnX from '@/app/assets/products/all-on-x-hybrid.png';
import imgEmax from '@/app/assets/products/emax-restoration.png';
import imgSurgical from '@/app/assets/products/surgical-guides.png';
import imgNightGuard from '@/app/assets/products/night-gaurds.png';
import imgModels from '@/app/assets/products/printed-models.png';

import imgZirconiaHybridCustomAbutment from '@/app/assets/products/new-zirconia-hybrid-custom-abutment-poster.png';
import imgWaxUp from '@/app/assets/products/wax_up_poster.png';
import imgTitaniumCustomAbutments from '@/app/assets/products/new-titanium-custom-abutments-poster.png';
import imgFullContourZirconia from '@/app/assets/products/full-contour-zirconia-poster.png';
import imgAcrylicDenture from '@/app/assets/products/new-acrylic-denture-poster.png';
import imgAcrylicPartial from '@/app/assets/products/acrylic-partial-poster.png';
import imgPartialMetalFramework from '@/app/assets/products/partial_metal_framework_poster.png';
import imgTemporaries from '@/app/assets/products/Temporaries-poster.png';
import imgScrewRetainedZirconiaBridge from '@/app/assets/products/updated_screw_retained_zirconia_bridge_poster.png';
import imgScrewRetainedPMMABridge from '@/app/assets/products/pmma_screw_retained_hybrid_poster.png';
import imgProcessImplantAcrylicDenture from '@/app/assets/products/updated_process_Implant_poster.png';
import imgPorcelainFusedToZirconia from '@/app/assets/products/Porcelain-Fused-to-Zirconia-poster-1.png';
import imgMillableFlexiblePartials from '@/app/assets/products/rpd_flexi_poster.png';
import imgScrewmentableCrownAbutmentWithScrewChannelCrown from '@/app/assets/products/new-screwmentable-crown-poster-1.png';
import imgZirconiaScrewRetainedCrownWithTiBase from '@/app/assets/products/zirconia_screw_retained_crown_w_ti_base_poster-1.png';
import imgFlexiblePartials from '@/app/assets/products/rpd_flexi_poster (1).png';
import imgZirconiaHybrid from '@/app/assets/products/zirconia_hybrid_poster.png';
import imgScrewRetainedBridge from '@/app/assets/products/updated_screw_retained_bridge_poster.png';
import imgTemporaryBridge from '@/app/assets/products/updated_temporary_bridge_poster.png';
import imgScrewmentable from '@/app/assets/products/screwmentable-1.png-1.png';
import imgDentalImplantRestoration from '@/app/assets/products/implant_crowns_from_our_dental_implant_lab.png';

export const PRODUCT_CARDS = [
  { id: 'zirconia-crowns', filterCat: 'crowns', label: 'Crown & Bridge', desc: 'High-strength zirconia crowns milled to sub-30µm precision. Delivered in 5 days.', img: imgZirconia },
  { id: 'dental-implant-restoration', filterCat: 'implants', label: 'Implant Solutions', desc: 'Screw-retained and cement-retained implant crowns on Ti-base or custom abutments. Sub-30µm fit, delivered in 5 business days.', img: imgDentalImplantRestoration },
  { id: 'all-on-x-hybrids', filterCat: 'implants', label: 'Implant Solutions', desc: 'Full-arch implant restorations — All-on-4, All-on-6, and custom hybrid frameworks.', img: imgAllOnX },
  { id: 'e-max-restorations', filterCat: 'crowns', label: 'Ceramics', desc: 'Lithium disilicate for unmatched translucency and strength in anterior and posterior cases.', img: imgEmax },
  { id: 'surgical-guides', filterCat: 'implants', label: 'Implant Solutions', desc: 'CBCT-based digitally planned implant surgical guides for precise, predictable placement.', img: imgSurgical },
  { id: 'night-guards', filterCat: 'removables', label: 'Digital Removables', desc: 'Custom-milled hard and soft night guards for bruxism and TMJ protection.', img: imgNightGuard },
  // { id: 'printed-models-dies', filterCat: 'appliances', label: 'Models & Dies', desc: 'High-accuracy 3D-printed study models and working dies for planning and fabrication.', img: imgModels },
  { id: 'zirconia-hybrid-custom-abutment', filterCat: 'implants', label: 'Implant Solutions', desc: 'Combine titanium strength with zirconia aesthetics for bespoke restorations.', img: imgZirconiaHybridCustomAbutment },
  { id: 'wax-up', filterCat: 'appliances', label: 'Models & Dies', desc: 'Preparatory models for fit, form, and aesthetic verification prior to fabrication.', img: imgWaxUp },
  { id: 'titanium-custom-abutments', filterCat: 'implants', label: 'Implant Solutions', desc: 'Custom-designed titanium abutments for a stable base and custom fit.', img: imgTitaniumCustomAbutments },
  // { id: 'full-contour-zirconia', filterCat: 'crowns', label: 'Ceramics', desc: 'Highest strength ceramic restoration, ideal for bruxers and grinders.', img: imgFullContourZirconia },
  { id: 'acrylic-denture', filterCat: 'removables', label: 'Digital Removables', desc: 'Durable, moldable full dentures that adapt comfortably over time.', img: imgAcrylicDenture },
  { id: 'acrylic-partial', filterCat: 'appliances', label: 'Appliances', desc: 'Low-cost and practical partial denture solution for missing teeth.', img: imgAcrylicPartial },
  { id: 'partial-metal-framework', filterCat: 'removables', label: 'Digital Removables', desc: 'Detachable partial dentures on a solid base of high-quality alloys.', img: imgPartialMetalFramework },
  // { id: 'temporaries', filterCat: 'crowns', label: 'Crown & Bridge', desc: 'Interim crowns, bridges, and dentures for functional aesthetics.', img: imgTemporaries },
  // { id: 'screw-retained-zirconia-bridge', filterCat: 'implants', label: 'Implant Solutions', desc: 'Full arch zirconia bridge combining exceptional strength and beauty.', img: imgScrewRetainedZirconiaBridge },
  { id: 'screw-retained-pmma-bridge', filterCat: 'implants', label: 'Implant Solutions', desc: 'Full-arch PMMA bridge, flexible and highly resistant to wear.', img: imgScrewRetainedPMMABridge },
  // { id: 'process-implant-acrylic-denture', filterCat: 'implants', label: 'Implant Solutions', desc: 'Acrylic dentures with implant attachments for custom, stable fit.', img: imgProcessImplantAcrylicDenture },
  { id: 'porcelain-fused-to-zirconia', filterCat: 'crowns', label: 'Ceramics', desc: 'Combine zirconia durability with premium feldspathic porcelain aesthetics.', img: imgPorcelainFusedToZirconia },
  // { id: 'millable-flexible-partials', filterCat: 'removables', label: 'Digital Removables', desc: 'Novel lightweight partial dentures combining flexibility and strength.', img: imgMillableFlexiblePartials },
  { id: 'screwmentable-crown-abutment-with-screw-channel-crown', filterCat: 'implants', label: 'Implant Solutions', desc: 'Secure titanium abutments combined with retrievable screw channel crowns.', img: imgScrewmentableCrownAbutmentWithScrewChannelCrown },
  { id: 'zirconia-screw-retained-crown-with-ti-base', filterCat: 'implants', label: 'Implant Solutions', desc: 'Zirconia crown on a titanium base for stable, retrievable restorations.', img: imgZirconiaScrewRetainedCrownWithTiBase },
  { id: 'flexible-partials', filterCat: 'removables', label: 'Digital Removables', desc: 'Removable prosthetics flexing to fit without metal clasps.', img: imgFlexiblePartials },
  { id: 'zirconia-hybrid', filterCat: 'implants', label: 'Implant Solutions', desc: 'Full arch zirconia hybrid combining strength and beautiful aesthetics.', img: imgZirconiaHybrid },
  { id: 'screw-retained-bridge', filterCat: 'implants', label: 'Implant Solutions', desc: 'Milled bridge providing a secure, stable connection to the jawbone.', img: imgScrewRetainedBridge },
  { id: 'temporary-bridge', filterCat: 'crowns', label: 'Crown & Bridge', desc: 'Short-term solution matching natural tooth color during healing.', img: imgTemporaryBridge },
  { id: 'screwmentable', filterCat: 'implants', label: 'Implant Solutions', desc: 'Screw-retained crown designed on a custom abutment for perfect fit.', img: imgScrewmentable }
];
