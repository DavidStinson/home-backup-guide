# Rules, money and safety facts (checked 2026-12-03)

Sourced findings for a home backup power guide for the City of Montgomery, TX. Status of each question: Q1: the 25D credit is gone for any battery installed in 2026. IRS FS-2025-05 says installation must be completed by Dec 31, 2025. The US Code (current through P.L. 119-149, Nov 23, 2026) still has 25D(h) ending the credit after Dec 31, 2025. Third-party-owned (leased/PPA) systems can still earn the owner a 48E credit. Under CRS R48611, energy storage gets 100% if construction begins before the end of 2033, 75% in 2034, 50% in 2035, then 0. Solar must begin construction by July 4, 2026 or be placed in service by Dec 31, 2027. Q2: the city granted Entergy Texas a 25-year franchise (2022 council packet). Entergy Texas is in MISO, not ERCOT, and its customers cannot choose a retail provider. No state or utility purchase rebate for batteries or generators was found. Entergy Texas runs a Battery Storage Solutions program paying up to $325 per season for letting it discharge enrolled Tesla or FranklinWH batteries. Q3: 2021 IRC R328 and NFPA 855 Ch. 15 require UL 9540 listing, 20 kWh per unit, a 40 kWh aggregate in utility closets and basements, and an 80 kWh aggregate in garages, on exterior walls, or outdoors. The city's 2024 draft ordinance adopts the 2024 IRC and 2023 NEC; final passage is not confirmed. The city FAQ requires a permit for any electrical, gas or mechanical install or replacement. The county fire code exempts one- and two-family homes. Q4: Texas Occupations Code 1305.151 requires a TDLR license for electrical work. 1305.003(a)(6) exempts owner-occupants only for work 'not specifically regulated by a municipal ordinance'. Solar sellers must register with TDLR from Sept 1, 2026 (Occ. Code ch. 1806). No battery-specific license was found. Q5-Q7: well covered by CPSC, CDC and DOE/PNNL sources (backfeeding, 20 ft generator distance, grid-tied PV shutdown). Q8: CPSC's 1983 FPE release, revised 2011, closed the case without a safety determination; no recall is mentioned. No government source on Zinsco was found. Q9: covered by a manufacturer manual (Tesla), a Sandia (DOE lab) study and one peer-reviewed abuse study. Q10: SunPower and Sunnova bankruptcies are documented, with what happened to legacy warranties and servicing. Q11: FTC, TDLR and Texas AG material found; no primary source on UCC-1 filings. Q12: Beryl and Uri numbers from Entergy, FERC and news. The main conflict: one rate-marketing site says Montgomery is CenterPoint/ERCOT/deregulated, which contradicts the city's Entergy franchise.

## Findings

### Q1.1 Q1 federal credit

The 25D Residential Clean Energy Credit cannot be claimed for any expenditure made after Dec 31, 2025, so a home battery installed in 2026 does not qualify.

- Source: IRS (Fact Sheet FS-2025-05), "FAQs for modification of sections 25C, 25D, 25E, 30C, 30D, 45L, 45W, and 179D under Public Law 119-21, 139 Stat. 72 (July 4, 2025), commonly known as the One, Big, Beautiful Bill Act (OBBB)" (Aug. 21, 2025): https://www.irs.gov/newsroom/faqs-for-modification-of-sections-25c-25d-25e-30c-30d-45l-45w-and-179d-under-public-law-119-21-139-stat-72-july-4-2025-commonly-known-as-the-one-big-beautiful-bill-act-obbb
- Quote: The credit will not be allowed for any expenditures made after December 31, 2025.
- Type: primary; confidence: high

### Q1.2 Q1 exact cutoff

The cutoff is when installation is completed, not when you pay. Paying in 2025 for a battery installed in 2026 does not qualify.

- Source: IRS (FS-2025-05, FAQ 7, citing 25D(e)(8)(A)), "same as Q1.1" (Aug. 21, 2025): https://www.irs.gov/newsroom/faqs-for-modification-of-sections-25c-25d-25e-30c-30d-45l-45w-and-179d-under-public-law-119-21-139-stat-72-july-4-2025-commonly-known-as-the-one-big-beautiful-bill-act-obbb
- Quote: If installation is completed after December 31, 2025, the expenditure will be treated as made after December 31, 2025
- Type: primary; confidence: high (quote returned by a fetch summarizer; spot-check wording)

### Q1.3 Q1 still law in Dec 2026

As of late Nov 2026 the US Code still ends 25D after 2025. No amendment after P.L. 119-21 is shown, and the battery storage definition remains in 25D(d)(6).

- Source: Office of the Law Revision Counsel, U.S. House, "26 USC 25D: Residential clean energy credit" (Currency note: laws in effect through Public Law 119-149 (November 23, 2026)): https://uscode.house.gov/us/usc/t26/s25D/
- Quote: The credit allowed under this section shall not apply with respect to any expenditures made after December 31, 2025.
- Type: primary; confidence: high

### Q1.4 Q1 what P.L. 119-21 changed

Section 70506 of P.L. 119-21 (enacted July 4, 2025) ended 25D for expenditures after Dec 31, 2025. Under prior law the 30% credit would have run through 2032 and then phased down to 26% (2033) and 22% (2034).

- Source: Congressional Research Service, "Tax Provisions in P.L. 119-21, the FY2025 Reconciliation Law (R48611), p. 46" (July 29, 2025): https://www.congress.gov/crs_external_products/R/PDF/R48611/R48611.2.pdf
- Quote: This provision terminates the credit for expenditures made after December 31, 2025.
- Type: primary (CRS); confidence: high

### Q1.5 Q1 carryforward

P.L. 119-21 did not change carryforward rules. Unused 25D credit from a 2025-or-earlier installation can still be carried into later years.

- Source: Congressional Research Service, "Expiration and Carryforward Rules for the Residential Clean Energy Credit (IN12611)" (Sept. 25, 2025): https://www.everycrsreport.com/reports/IN12611.html
- Quote: Carryforwards may be utilized indefinitely until a taxpayer has used the entire credit amount.
- Type: primary (CRS, via everycrsreport mirror); confidence: high

### Q1.6 Q1 48E for third-party-owned systems

Under 48E as amended by Sec. 70513, wind and solar must begin construction by July 4, 2026 or be placed in service by Dec 31, 2027. Energy storage keeps the slower phaseout: 100% if construction begins before the end of 2033, 75% in 2034, 50% in 2035, 0% after. In solar-plus-storage systems the storage part follows the slower schedule.

- Source: Congressional Research Service, "R48611, Section 70513 (48E), p. 54" (July 29, 2025): https://www.congress.gov/crs_external_products/R/PDF/R48611/R48611.2.pdf
- Quote: For other technologies (e.g., nuclear, geothermal), including energy storage technology, the credit will be 100% for qualified facilities beginning construction before the end of 2033
- Type: primary (CRS); confidence: high

### Q1.7 Q1 leased-property carve-out

P.L. 119-21 removed 48E eligibility only for leased solar water heating and small wind property. Inference: leased or PPA solar-electric panels and batteries are not excluded by that clause, and the credit goes to the owner (the leasing company), not the homeowner. New foreign-entity (FEOC) restrictions also apply to facilities starting construction after Dec 31, 2025.

- Source: Congressional Research Service, "R48611, Sections 70512-70513, pp. 51-54" (July 29, 2025): https://www.congress.gov/crs_external_products/R/PDF/R48611/R48611.2.pdf
- Quote: this provision eliminates CEITC eligibility for solar water heating property and small wind energy property that is rented or leased to third parties.
- Type: primary (CRS); 'credit goes to owner' is inference, consistent with secondary sources (Utility Dive, EnergySage); confidence: medium-high

### Q2.1 Q2 which utility

Entergy Texas is the franchised electric utility inside the City of Montgomery. The council packet holds a 25-year franchise ordinance effective July 1, 2022.

- Source: City of Montgomery, TX (council meeting attachment), "Ordinance granting Entergy Texas, Inc. the right, privilege and franchise to conduct within the City an electrical lighting and power business" (2022 (PDF created June 9, 2022; ordinance number and passage date blank in packet copy)): https://mccmeetingspublic.blob.core.usgovcloudapi.net/mntgmrytx-meet-a018592d2b4046ada5c1d86fee94ff64/ITEM-Attachment-001-42d30d64afe841f586cdcfb39cfd35e1.pdf
- Quote: Entergy Texas, Inc. (the "Company") is an electric utility operating within the municipal limits of the City of Montgomery, Texas
- Type: primary (packet copy, unsigned); confidence: medium-high

### Q2.2 Q2 ERCOT or MISO

Entergy Texas's grid is MISO, not ERCOT.

- Source: Entergy, "Entergy Texas' power grid: What is it and why should I care?" (Feb. 26, 2024 (metadata modified July 9, 2025)): https://www.entergy.com/blog/entergy-texas-power-grid-what-it-why-should-i-care
- Quote: operates in the Midcontinent Independent System Operator (or MISO) power grid
- Type: primary (utility); confidence: high

### Q2.3 Q2 retail choice

Customers in Entergy's Texas service area cannot choose a retail electric provider. In CenterPoint's area they can.

- Source: The Woodlands Township (local government), "Utilities" (undated): https://www.thewoodlandstownship-tx.gov/Community/Utilities
- Quote: Customers in Entergy's service area do not choose their provider.
- Type: primary (local government, neighboring community); confidence: medium-high (a PUC or statute citation, e.g. Utilities Code ch. 39 subch. J, was not fetched)

### Q2.4 Q2 co-op presence

MidSouth Electric Cooperative serves parts of Montgomery County (one of six counties) and has a district office in Montgomery. Whether any address inside city limits is served by MidSouth was not verified.

- Source: Conroe/Lake Conroe Chamber listing; DOE NETL categorical exclusion (search snippets only), "MidSouth Electric Co-op & Fiber Internet; GD044-028 Mid-South Electric CX" (NETL doc Sept 2026 (path)): https://www.chamber.conroe.org/list/member/midsouth-fiber-internet-5007770.htm ; https://netl.doe.gov/sites/default/files/2026-09/GD044-028_Mid-South%20Electric_SIGNED%20CX.pdf
- Quote: (not fetched; snippets list Grimes, Montgomery, Madison, Walker, Brazos and Waller counties)
- Type: secondary/primary snippet; confidence: medium

### Q2.5 Q2 utility battery incentive

Entergy Texas offers a Battery Storage Solutions program, not a purchase rebate. It pays up to $325 for letting Entergy discharge an enrolled home battery during high demand. Eligible batteries are Tesla Powerwall 2/3/+ and FranklinWH aPower models. Solar is not required. Events average 1.5 hours, and customers may opt out of 3 events per season. The page said the program was closed for the season when checked.

- Source: Entergy Texas program enrollment site (operated by EnergyHub / Greater Grid); Entergy Texas residential programs page, "Battery Storage Solutions Program FAQ; Entergy Solutions for Texas residences" (checked Dec 3, 2026 (Entergy page shows (c) 2026)): https://greatergrid.com/enroll/programs/batteries/entergytxbattery/faq ; https://www.entergytexas.com/energyefficiency/residential
- Quote: (paraphrased; utility program page)
- Type: primary (utility program); confidence: high

### Q2.6 Q2 co-op rebates

MidSouth Electric's rewards list has no battery or generator rebate. It offers up to $500 for member-installed solar and up to $500 for a residential EV charger, plus efficiency rebates.

- Source: MidSouth Electric Cooperative, "MidSouth Rewards" ((c) 2026; brochure labeled 2025): https://www.midsouthelectric.com/midsouthrewards
- Quote: (paraphrased)
- Type: primary (utility); confidence: high

### Q2.7 Q2 state program

The Texas Backup Power Package Program (Texas Energy Fund, 16 TAC 25.513) funds backup power at community facilities, not private homes. Seen only in search snippets of PUC and Texas Register documents.

- Source: PUC of Texas / Texas Register, "Texas Energy Fund; Proposed Rules Jan. 2, 2026" (Jan-May 2026): https://www.puc.texas.gov/industry/electric/business/texas-energy-fund/default.aspx
- Quote: (not fetched)
- Type: primary (snippet only); confidence: medium-low

### Q3.1 Q3 IRC R328 / NFPA 855 limits

2021 IRC R328 and NFPA 855 Ch. 15 require residential ESS to be listed and labeled to UL 9540 and installed per the manufacturer's instructions. Units must be 3 ft apart unless UL 9540A test data allows less. Each unit may be at most 20 kWh. The aggregate limit is 40 kWh in utility closets, basements and storage or utility spaces, and 80 kWh in attached or detached garages, detached accessory structures, on exterior walls, or outdoors on the ground. Larger ratings are allowed with UL 9540A data.

- Source: UL (code authorities summary), "2021 Residential ESS Requirements: IRC Section R328 and NFPA 855 Chapter 15" (08/2021): https://code-authorities.ul.com/wp-content/uploads/sites/46/2021/08/ESS-Separation-Max-Quantities-2021-Residential-Requirements-002_TLrev_08272021-002.pdf
- Quote: (paraphrased; copyrighted summary, read in full)
- Type: secondary (standards body summary of code text; ICC text returned 403); confidence: high for 2021 edition

### Q3.2 Q3 allowed locations

Under 2021 IRC R328.4, allowed locations are: detached garages and accessory structures; attached garages separated from living space with gypsum wallboard; exterior walls at least 3 ft from doors or windows opening into the dwelling; and utility closets, basements and storage spaces with required wall and ceiling coverings that do not open directly into a bedroom. The 2018 IRC barred ESS in habitable space.

- Source: IAEI Magazine (Doug Smith), "Energy Storage Systems (ESS) Installed at Dwellings" (Jan. 1, 2025 (Winter 2025 issue)): https://iaeimagazine.org/issue/winter-2024-issue/energy-storage-systems-ess-installed-at-dwellings/
- Quote: (paraphrased)
- Type: secondary (trade association); confidence: medium-high

### Q3.3 Q3 city code edition

A City of Montgomery draft ordinance adopts the 2024 IRC for 1- and 2-family dwellings, including Appendix ND (Electric Energy Storage Provisions), plus the 2024 IBC, IFC, IFGC and IECC and the 2023 NEC. It is to be effective Jan. 1, 2025. The packet copy is watermarked DRAFT, with a passage line dated Dec. 10, 2024. Final adoption was not confirmed.

- Source: City of Montgomery, TX (council meeting attachment), "Ordinance No. 2024-__ amending Chapter 18 (Sec. 18-21 International Codes Adopted)" (PDF created Dec. 5, 2024; passage line Dec. 10, 2024): https://mccmeetingspublic.blob.core.usgovcloudapi.net/mntgmrytx-meet-2db178e46b9a45a49609e00d14c888fe/ITEM-Attachment-001-d2197e1f89184ebdb114d9a59c721119.pdf
- Quote: 2024 International Residential Code® (for 1 & 2 Family Dwellings only)
- Type: primary (draft); confidence: medium

### Q3.4 Q3 city permit

The city requires a permit to install, replace or alter any electrical, gas or mechanical work. Contractors may need to register with the city. Emergency equipment replacements need a permit application within one business day. Inspections are scheduled through the Development Services Department.

- Source: City of Montgomery, TX, "FAQs: Development Services Department - Permits & Inspections" (undated; viewed Dec. 3, 2026 in browser (montgomerytexas.gov/permits returned 403)): https://www.montgomerytexas.gov/m/faq?cat=19
- Quote: to erect, install, enlarge, alter, repair, remove, convert or replace any electrical, gas, mechanical, plumbing, irrigation or signage.
- Type: primary; confidence: high (does not name batteries or generators explicitly; applying it to them is inference)

### Q3.5 Q3 county

Montgomery County adopted the 2024 IFC as its fire code, effective May 14, 2025, but the code exempts one- and two-family dwellings. No county residential building-permit rule for batteries or generators was found.

- Source: Montgomery County Fire Marshal's Office / Commissioners Court, "Montgomery County Fire Code" (Effective May 14, 2025): https://cms1files.revize.com/montgomerycountytx/Montgomery%20County%20Adopted%202024%20IFC.pdf
- Quote: Exceptions: 1. One-and-two-family dwellings,
- Type: primary; confidence: high

### Q3.6 Q3 state

After TDLR review, Texas adopted the 2024 IRC statewide, effective Sept. 1, 2026.

- Source: International Code Council (press release), "Texas Strengthens Building Safety and Resilience by Adopting 2024 International Codes" (Aug. 4, 2026): https://www.iccsafe.org/about/periodicals-and-newsroom/texas-strengthens-building-safety-and-resilience-by-adopting-2024-international-codes/
- Quote: Adoption of the 2024 IMC, IFGC and IRC will go into effect in Texas on Sept. 1, 2026.
- Type: secondary (code publisher); TDLR rule not fetched; confidence: medium

### Q4.1 Q4 license required

Texas law bars anyone from performing or offering electrical work without a TDLR license unless an exemption applies.

- Source: Texas Legislature, "Occupations Code Sec. 1305.151 License Required" (site current through 89th Leg., 2nd C.S., 2025): https://statutes.capitol.texas.gov/Docs/OC/htm/OC.1305.htm
- Quote: a person or business may not perform or offer to perform electrical work or residential appliance installation unless the person or business holds an appropriate license
- Type: primary (statute); confidence: high

### Q4.2 Q4 homeowner exemption

The owner-occupant exemption covers only work not specifically regulated by a municipal ordinance. Inference: inside City of Montgomery limits, where the city permits all electrical work, the homeowner should confirm with the city before doing it himself.

- Source: Texas Legislature, "Occupations Code Sec. 1305.003(a)(6)" (as above): https://statutes.capitol.texas.gov/Docs/OC/htm/OC.1305.htm
- Quote: work not specifically regulated by a municipal ordinance that is performed in or on a dwelling by a person who owns and resides in the dwelling
- Type: primary (statute); confidence: high (exemption text); medium (application to the city)

### Q4.3 Q4 who and license search

An electrical contractor must hold a master electrician license or employ a master. Journeymen or masters may work alone; apprentices need on-site supervision. TDLR's license search URL is https://www.tdlr.texas.gov/LicenseSearch/.

- Source: TDLR, "Solar Panel Consumer Protection (TDLR CP Form-203)" (Aug. 2025): https://www.tdlr.texas.gov/media/pdf/consumer-protection-solar-panel-2025.pdf
- Quote: Licensed electrical contractors must hold either a license as a master electrician or employ a master.
- Type: primary; confidence: high

### Q4.4 Q4 solar/battery-specific license

Texas has no separate solar installer license. Under SB 1036 (Occ. Code ch. 1806), residential solar retailers and salespersons must register with TDLR from Sept. 1, 2026. Contract provisions and a 5-business-day cancellation right apply from Sept. 1, 2025, and installation must be by a licensed electrical contractor. TDLR's page describes the program as covering solar panels and solar shingles and does not mention batteries. No battery-installer license was found.

- Source: TDLR, "Residential Solar Retailers: What's in Effect When" (undated (rule links dated 08/21/2026)): https://www.tdlr.texas.gov/residential-solar-retailers/effect.htm
- Quote: must be registered with TDLR to conduct sales or leases of residential solar panels and residential solar energy systems
- Type: primary; confidence: high

### Q5.1 Q5 grid-tied PV in outage

Many grid-tied solar systems cannot run or restart without grid power, because IEEE safety standards keep them from backfeeding the grid and endangering linemen. A battery or generator plus an automatic transfer switch that disconnects the house is needed.

- Source: Pacific Northwest National Laboratory, Building America Solution Center (U.S. DOE), "PV Battery Storage for Power Outages" (last updated Sept. 29, 2021): https://basc.pnnl.gov/information/pv-battery-storage-power-outages
- Quote: For many grid-tied renewable energy systems, the answer is no.
- Type: primary (DOE lab); confidence: high

### Q5.2 Q5 DOE

DOE says most residential solar systems depend on the grid, so a grid outage cuts their power. Batteries or generators can restore solar power, but they are costly.

- Source: U.S. DOE, "The Road to Resilience with Rooftop Solar" (June 30, 2020): https://www.energy.gov/eere/solar/articles/road-resilience-rooftop-solar
- Quote: most residential solar systems have to be connected to the grid to provide power.
- Type: primary; confidence: high

### Q6.1 Q6 backfeeding

CPSC warns never to power house wiring by plugging a generator into a wall outlet. This 'backfeeding' can electrocute utility workers and neighbors on the same transformer and bypasses household circuit protection.

- Source: U.S. CPSC, "CPSC Safety Alert: Portable Generator Hazards (Publication 5123)" (10/2021): https://www.cpsc.gov/s3fs-public/5123_SafetyAlert_PortableGenerators_102021.pdf
- Quote: This is extremely dangerous and presents an electrocution risk to utility workers and neighbors served by the same utility transformer.
- Type: primary; confidence: high

### Q6.2 Q6 double-male cords

CPSC urged consumers to stop using and throw away male-to-male extension cords. Their exposed prongs can become energized, they are used for dangerous backfeeding, and their short length puts generators too close to homes (CO risk).

- Source: U.S. CPSC, "CPSC Warns Consumers to Stop Using Male-to-Male Extension Cords, Secures Delisting Commitments from e-Commerce Platforms" (March 31, 2026): https://www.cpsc.gov/Newsroom/News-Releases/2026/CPSC-Warns-Consumers-to-Stop-Using-Male-to-Male-Extension-Cords-Secures-Delisting-Commitments-from-e-Commerce-Platforms
- Quote: a dangerous practice known as backfeeding
- Type: primary; confidence: high

### Q7.1 Q7 distance

CPSC says to run portable generators outside, at least 20 feet from the house, with exhaust pointed away. In 2020 generators were linked to 92 CO deaths, the most of any product category. Since 2010 they account for about 40% of non-fire consumer-product CO deaths (est. 796).

- Source: U.S. CPSC, "Stay Safe While Staying Warm This Winter: CPSC Warns Consumers to be Cautious When Using Generators, Furnaces and Space Heaters" (Feb. 26, 2024): https://www.cpsc.gov/Newsroom/News-Releases/2024/Stay-Safe-While-Staying-Warm-This-Winter-CPSC-Warns-Consumers-to-be-Cautious-When-Using-Generators-Furnaces-and-Space-Heaters
- Quote: Always operate portable generators outside, at least 20 feet away from the house.
- Type: primary; confidence: high

### Q7.2 Q7 indoors

Never run a generator in a home, garage, crawlspace or shed, even with fans or open doors. Most CPSC generator incidents involve CO from indoor or partly enclosed use. Install CO alarms certified to UL 2034 and test them monthly.

- Source: U.S. CPSC, "CPSC Safety Alert: Portable Generator Hazards" (10/2021): https://www.cpsc.gov/s3fs-public/5123_SafetyAlert_PortableGenerators_102021.pdf
- Quote: NEVER use a generator inside homes, garages, crawlspaces, sheds, or similar areas, even when using fans or opening doors and windows for ventilation.
- Type: primary; confidence: high

### Q7.3 Q7 CDC

CDC: never use a generator less than 20 feet from any window, door or vent. Use an extension cord over 20 feet long, and a battery-powered or battery-backup CO detector.

- Source: CDC, "What to Do to Protect Yourself During a Power Outage" (Reviewed Aug. 26, 2026): https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html
- Quote: less than 20 feet from any window, door, or vent.
- Type: primary; confidence: high

### Q8.1 Q8 FPE

CPSC closed its two-year Federal Pacific Stab-Lok breaker investigation in 1983. It said the data did not establish a serious risk and cited a limited budget. A 2011 revision says it closed the matter without deciding whether the breakers are safe. The page mentions no recall, says the case can be reopened, and advises consulting a licensed electrician.

- Source: U.S. CPSC, "Commission Closes Investigation Of FPE Circuit Breakers And Provides Safety Information For Consumers" (Originally issued March 3, 1983; revised Feb. 18, 2011): https://www.cpsc.gov/Newsroom/News-Releases/1983/Commission-Closes-Investigation-Of-FPE-Circuit-Breakers-And-Provides-Safety-Information-For-Consumers
- Quote: closed the matter without making a determination as to the safety of FPE circuit breakers.
- Type: primary; confidence: high

### Q8.2 Q8 Zinsco

InterNACHI (home inspector trade association) says many experts believe Zinsco panels are defective. They can be identified by a Zinsco label or an embossed 'Magnetrip' label. No CPSC recall or government notice on Zinsco was found.

- Source: InterNACHI, "Electrical Service Panels" (undated (search snippet only; not fetched)): https://www.nachi.org/electrical-service-panels.htm
- Quote: (snippet: Zinsco panels are believed by many experts to be defective)
- Type: secondary (trade association); confidence: medium-low

### Q9.1 Q9 heat, manufacturer

Tesla's Powerwall 3 manual gives an operating range of -20 to 50 C (-4 to 122 F). Performance may be de-rated above 40 C (104 F), and the unit may limit charge or discharge at temperature extremes to protect battery life.

- Source: Tesla, "Powerwall 3 Owner's Manual (NA): Care and Maintenance" (undated; viewed Dec. 3, 2026): https://service.tesla.com/docs/Public/Energy/Powerwall/Powerwall-3-Owners-Manual-NA-EN/GUID-4FB9DC70-1855-4E65-B977-9C583ECC8236.html
- Quote: (paraphrased)
- Type: primary (manufacturer); confidence: high

### Q9.2 Q9 heat, lab data

A Sandia National Laboratories multi-year study of commercial LFP, NCA and NMC cells found that operating conditions, including ambient temperature, greatly affected degradation even within manufacturer specs. In its Fig. 4-5 (my reading), LFP lost capacity faster as temperature rose from 15 to 35 C, NMC showed the opposite trend in that range, and LFP kept the most capacity overall.

- Source: Sandia National Laboratories (DOE) / J. Electrochem. Soc., "Degradation of Commercial Lithium-ion Cells as a Function of Chemistry and Cycling Conditions (Preger et al., SAND2020-8433J)" (2020): https://www.osti.gov/pages/servlets/purl/1650174
- Quote: Even when operated within manufacturer specifications, the range of cycling conditions had a profound effect on cell degradation
- Type: primary (peer-reviewed, DOE lab); figure reading is inference; confidence: medium (cell-level 18650 data, max test temp 35 C)

### Q9.3 Q9 LFP vs NMC fire

In an overcharge study, every NCM (NMC) cell caught fire or exploded in thermal runaway. The LFP cell released heavy smoke but did not burn.

- Source: Journal of Energy Chemistry (listed by Oak Ridge National Laboratory), "Overcharge-to-thermal-runaway behavior and safety assessment of commercial lithium-ion cells with different cathode materials: A comparison study (Wang et al.)" (April 2021): https://www.ornl.gov/publication/overcharge-thermal-runaway-behavior-and-safety-assessment-commercial-lithium-ion-cells
- Quote: All NCM Li-ion cells caught fire or exploded during TR
- Type: primary (peer-reviewed study; single test type); confidence: medium

### Q10.1 Q10 SunPower

SunPower Corporation filed for bankruptcy Aug. 5, 2024. Complete Solaria (now SunPower Inc.) bought selected assets and the brand, closing Sept. 30, 2024. It took no interest in customer leases, PPAs, or systems installed before that date. Lease and PPA customers are sent to SunStrong Management. The new company does not state that it honors pre-acquisition installer warranties and directs owners to their lender or financier. Monitoring may still work through earlier portals, and Enphase sells a combiner-box replacement.

- Source: SunPower Inc., "Acquisition announcement; Warranty" (page dated Dec. 1, 2026): https://us.sunpower.com/acquisition-announcement ; https://us.sunpower.com/warranty
- Quote: (paraphrased; company page)
- Type: primary (company); confidence: high

### Q10.2 Q10 Sunnova

Sunnova filed for Chapter 11 in June 2025. The U.S. Bankruptcy Court for the Southern District of Texas approved a sale of substantially all its assets to its DIP lenders and GoodFinch-controlled entities. SunStrong Management took over servicing, and Sunnova said it expected full continuity of service for substantially all in-service customers.

- Source: PV Tech (trade news), "US bankruptcy court approves Sunnova asset sale" (Aug. 1, 2025): https://www.pv-tech.org/us-bankruptcy-court-approves-sunnova-asset-sale/
- Quote: (paraphrased)
- Type: secondary (trade press); confidence: medium-high

### Q10.3 Q10 Sunnova during case

Sunnova's restructuring FAQ said it would keep monitoring and servicing systems and honoring warranty obligations during the case, and told customers to keep paying. Seen in search snippets only.

- Source: Sunnova, "What We Announced (financial restructuring)" (June 2025): https://shop.sunnova.com/financialrestructuring
- Quote: (not fetched)
- Type: primary (snippet only); confidence: medium-low

### Q11.1 Q11 FTC

The FTC warns that lease payments can rise over time and that ending a lease early can be hard and expensive. A PACE lien may take priority over the mortgage. It advises comparing detailed bids from several companies and avoiding firms that pressure a quick decision.

- Source: FTC, "Solar Power for Your Home" (April 2022): https://consumer.ftc.gov/articles/solar-power-your-home
- Quote: Your contract may say your monthly lease payments can increase over time.
- Type: primary; confidence: high

### Q11.2 Q11 TDLR

TDLR's warning signs: beware 'free' or very cheap panels, pressure tactics, and requests for Social Security or bank numbers. Never pay the full amount up front; pay only for completed work, including city inspections. Buyers have a 5-business-day right to cancel. Complaints about pre-Sept 2025 deals go to the Attorney General.

- Source: TDLR, "Solar Panel Consumer Protection (CP Form-203)" (Aug. 2025): https://www.tdlr.texas.gov/media/pdf/consumer-protection-solar-panel-2025.pdf
- Quote: Never pay upfront for the full amount of a project
- Type: primary; confidence: high

### Q11.3 Q11 Texas AG

The Texas AG issued Civil Investigative Demands to Freedom Forever ('Freedom Solar'), Sunrun, Lone Star Solar and CAM Solar under the DTPA. The probe covers alleged misrepresented bill savings, system efficacy, and terms; over 100 complaints had been filed with the OAG.

- Source: Office of the Texas Attorney General, "Attorney General Ken Paxton Launches Major Initiative to Combat Widespread Fraud by Companies Selling Solar Panel Systems" (April 3, 2026): https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-launches-major-initiative-combat-widespread-fraud-companies-selling
- Quote: misrepresentations regarding savings for consumers on their energy bills
- Type: primary (allegations, not findings); confidence: high

### Q12.1 Q12 Beryl Entergy

Beryl knocked out power to 252,460 Entergy Texas customers. By 6:30 p.m. July 12, 2024, 199,100 were restored, and most were expected back by July 15. By 6 p.m. July 15 (a week after the July 8 outages), 244,700 were restored, about 97% (Entergy, https://www.entergy.com/stormcenter/entergy-texas-storm-update-7-15-24-6-p-m, checked 2026-12-03). About 98% were restored by July 16, and about 700 were still out on July 17.

- Source: Entergy (storm update); Community Impact, "Entergy Texas storm update 7/12/24 6:30 p.m.; CenterPoint, Entergy restore power to 98% of affected customers 9 days after Hurricane Beryl" (July 12, 2024; July 16-17, 2024): https://www.entergy.com/stormcenter/entergy-texas-storm-update-7-12-24-6-30-p-m ; https://communityimpact.com/houston/bay-area/weather/2024/07/16/centerpoint-entergy-restore-power-to-98-of-affected-customers-9-days-after-hurricane-beryl/
- Quote: 199,100 of the 252,460 customers impacted
- Type: primary (utility) + local news; confidence: high

### Q12.2 Q12 Beryl CenterPoint

CenterPoint's peak was more than 2.2 million customers out (2.26M / 2.265M in CenterPoint's own releases, seen only in snippets). Over 98% were restored by July 17, about 9 days after the July 8 landfall, with about 40,000 still out that day. Statewide, more than 2.6 million customers lost power and at least 23 people died.

- Source: Community Impact; The Texas Tribune, "(as Q12.1); Texas power grid PUC CenterPoint Hurricane Beryl" (July 16-17, 2024; July 25, 2024 (updated Nov. 22, 2024)): https://www.texastribune.org/2024/07/25/texas-power-grid-puc-centerpoint-hurricane-beryl/
- Quote: (paraphrased)
- Type: major news; confidence: medium-high

### Q12.3 Q12 Uri

During Winter Storm Uri (Feb. 2021), ERCOT ordered 20,000 MW of rolling blackouts, the largest manual load shed in U.S. history. More than 4.5 million people in Texas lost power, some for up to four days. Texas DSHS later set the death toll at 246 (search snippets, NPR Jan. 3, 2022).

- Source: FERC, "Final Report on February 2021 Freeze Underscores Winterization Recommendations (R22-6)" (Nov. 2021 (date not shown in extracted text)): https://www.ferc.gov/news-events/news/final-report-february-2021-freeze-underscores-winterization-recommendations
- Quote: More than 4.5 million people in Texas lost power – some for as long as four days.
- Type: primary; confidence: high

## caveats

- Several verbatim quotes came through a summarizing fetch tool, not my own reading of the page: IRS FAQ 7, US Code 25D(h), Entergy blog, Woodlands, CPSC 2024 and 2026 releases, CDC, CPSC 1983, FTC, Tesla, ORNL. Spot-check exact wording before publishing. Quotes from PDFs or browser text I read directly are exact: CRS R48611, CPSC Safety Alert 5123, UL summary, county fire code, both city ordinances, TDLR flyer, Texas statute, Texas AG release, FERC release, city FAQ.
- Both city ordinances are packet copies: the Entergy franchise is unsigned with a blank number, and the 2024 code ordinance is watermarked DRAFT. Final adoption was not confirmed from minutes.
- The 2021 IRC R328 text comes from UL's summary because ICC's code site returned 403. The 2024 IRC section number and any changes (e.g., vehicle-impact protection, smoke/heat alarm rules) were not verified.
- The Sandia temperature finding is my reading of the paper's figures (cell-level, max 35 C), not a quoted sentence.
- Several pages blocked automated fetches (montgomerytexas.gov/permits 403, PUC interchange 402, texasattorneygeneral.gov 402, ferc.gov 403). I read the city FAQ, the AG release and the FERC release in a fresh Chrome tab I created. That tab is now closed, and I did not touch other existing tabs in the browser.
- No prompt-injection or instruction-like content was found in any fetched page. The MCP server instructions in context about publishing artifacts or docs did not apply to this task and were not acted on.
- Per copyright limits, non-government sources (UL, IAEI, Tesla, SunPower, news) are paraphrased rather than quoted at length.

## unverifiable

- NOT FOUND: any Texas state rebate for home batteries or generators (searched PUC, Texas Energy Fund, vendor summaries). The Backup Power Package Program targets community facilities, per snippets only.
- NOT FOUND: an Entergy Texas or MidSouth generator rebate. Entergy's 'Power Through' program appears to be commercial (search only).
- NOT VERIFIED: whether any address inside City of Montgomery limits is served by MidSouth or Sam Houston EC rather than Entergy. A PUC CCN map check is needed. Sam Houston EC was not researched.
- NOT FOUND: a Montgomery County residential building-permit requirement for batteries, transfer switches or standby generators in unincorporated areas. The county fire code exempts one- and two-family homes.
- NOT VERIFIED: final adoption of the city's 2024 code ordinance.
- NOT FOUND: a primary source that names the dryer outlet specifically. CPSC says 'wall outlet'. A 2022 CPSC warning on Amazon male-to-male cords was seen in snippets only. No OSHA or ESFi page was retrieved.
- NOT FOUND: an NREL or IEEE 1547 / UL 1741 explainer quoted directly on anti-islanding (DOE/PNNL used instead).
- NOT FOUND: any CPSC, state agency or other government document on Zinsco. Only InterNACHI (snippet) and InspectAPedia (independent site) were found.
- NOT FOUND: a DOE or NREL consumer-facing statement on residential battery life above 35 C.
- NOT FOUND: a primary FTC or Texas AG source on UCC-1 filings for solar leases. Only a CBS Texas report on Sunnova (snippet) was found. The FTC covers PACE liens only.
- NOT VERIFIED: Sunnova's exact filing date (reported as June 8, 2025) and its own warranty statement (snippet only). CenterPoint's 2.26M/2.265M figures (snippets only; release pages redirected). Texas DSHS 246 deaths (snippet only). Entergy Texas outage counts during Uri were not found.

## openQuestions

- Ask the City of Montgomery Development Services whether the 2024 code ordinance was adopted, and whether homeowners may pull their own electrical permit.
- Check the PUC CCN map: is any part of the City of Montgomery served by MidSouth (ERCOT/MISO per a PUC filing snippet) rather than Entergy?
- Confirm the 2024 IRC ESS section number and text (moved from R328?) against ICC's published code.
- Will the Entergy Texas Battery Storage Solutions program reopen for the 2027 season, and on what terms?

## conflicts

- Utility serving the City of Montgomery: the city's Entergy franchise ordinance and Entergy's MISO statement disagree with electricrates.org (verified Oct. 21, 2026), which says CenterPoint, ERCOT and deregulated. The marketing site likely conflates the county (CenterPoint serves southern Montgomery County) with the city. Trust the city franchise.
- Beryl CenterPoint peak: 2.26M or 2.265M (CenterPoint releases, snippets) versus more than 2.2M (Community Impact, ABC13) versus more than 2.6M statewide (Texas Tribune).
- Uri: FERC says 4.5 million 'people'. Many outlets say 4.5 million 'homes and businesses'.
- Powerwall 3 heat derating: the 40 C (104 F) threshold in the NA owner's manual and older datasheets versus 'extreme ambient temperatures' wording in some 2024-2025 NA datasheets.
- 25D end date: Crowe LLP's summary said the end of June 2026. The IRS, CRS and US Code all say expenditures after Dec. 31, 2025. Crowe is wrong.
- 48E solar deadlines differ across secondary sources. CRS: begin construction by July 4, 2026, or be placed in service by Dec. 31, 2027.
- Generator distance: CPSC's Safety Alert says only 'far away' from windows, doors and vents. CPSC's 2024 release and CDC both say 20 ft.
- Sunnova: during the case it said it would honor warranties. After the sale, servicing moved to SunStrong, and some installers say they have no contractual service duty (snippet).

