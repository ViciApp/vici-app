# Changelog

## [1.8.102](https://github.com/ViciApp/vici-app/compare/v1.8.101...v1.8.102) (2026-12-15)


### Miscellaneous Chores

* **icdc-core:** bump version to v0.4.0 ([#2036](https://github.com/ViciApp/vici-app/issues/2036)) ([aa97d2c](https://github.com/ViciApp/vici-app/commit/aa97d2cfe8ae58807a975078ce2cdb636bfc435a))

## [1.8.101](https://github.com/ViciApp/vici-app/compare/v1.8.100...v1.8.101) (2026-12-11)


### Documentation

* **school:** say the API mails the school code itself ([#2034](https://github.com/ViciApp/vici-app/issues/2034)) ([0554b10](https://github.com/ViciApp/vici-app/commit/0554b1085d1ec3da1bf26872ff262c107dfcca43))

## [1.8.100](https://github.com/ViciApp/vici-app/compare/v1.8.99...v1.8.100) (2026-12-10)


### Bug Fixes

* **landing:** a thrown card is dropped once it has landed off screen, not while it is still on it ([#2032](https://github.com/ViciApp/vici-app/issues/2032)) ([cbe3093](https://github.com/ViciApp/vici-app/commit/cbe3093c83d13f0755961fadb9c3ffcecec27506))
* **landing:** on a phone on its side the market sheet clears the Dynamic Island and the top bar and shows the market ([#2029](https://github.com/ViciApp/vici-app/issues/2029)) ([76ccffd](https://github.com/ViciApp/vici-app/commit/76ccffd2cc4cd20a52f16837735ddf6a7ab018e0))


### Tests

* **e2e:** reload the cover only once the app has marked it played, and wait for the Dash read after leaving the last page ([#2033](https://github.com/ViciApp/vici-app/issues/2033)) ([0c474e3](https://github.com/ViciApp/vici-app/commit/0c474e36ca67151ccade110c9994cfa139a5cfe8))
* **landing:** stamp the iPhone mark once the page is up, so the sheet test sees the bottom bar ([#2031](https://github.com/ViciApp/vici-app/issues/2031)) ([83936f4](https://github.com/ViciApp/vici-app/commit/83936f4a9a74cc318d133bd5af1944ad6d969f85))

## [1.8.99](https://github.com/ViciApp/vici-app/compare/v1.8.98...v1.8.99) (2026-12-10)


### Bug Fixes

* **wallet:** place every clearing event kind, so a new one cannot pass as a liquidation ([#2027](https://github.com/ViciApp/vici-app/issues/2027)) ([3115b7e](https://github.com/ViciApp/vici-app/commit/3115b7efb61019ccf59d7bb02c84161461b1511d))

## [1.8.98](https://github.com/ViciApp/vici-app/compare/v1.8.97...v1.8.98) (2026-12-09)


### Miscellaneous Chores

* **icdc-core:** bump version to v0.3.0 ([#2025](https://github.com/ViciApp/vici-app/issues/2025)) ([1fb48ae](https://github.com/ViciApp/vici-app/commit/1fb48ae72553255d185856025a4dae5079b66d2c))

## [1.8.97](https://github.com/ViciApp/vici-app/compare/v1.8.96...v1.8.97) (2026-12-08)


### Features

* **market:** offer only the calls a market's trading rules admit ([#2023](https://github.com/ViciApp/vici-app/issues/2023)) ([fd1b29d](https://github.com/ViciApp/vici-app/commit/fd1b29d0af304c967372162e2b9acfe1fe489fa8))

## [1.8.96](https://github.com/ViciApp/vici-app/compare/v1.8.95...v1.8.96) (2026-12-08)


### Bug Fixes

* **api:** staging.vici.app keeps reading the API while vici.app runs the app ([#2015](https://github.com/ViciApp/vici-app/issues/2015)) ([6f93035](https://github.com/ViciApp/vici-app/commit/6f93035cdb3e1420f7e7e759030125f65d783aa2))


### Documentation

* **ai:** keep the code standard in this repository ([#2018](https://github.com/ViciApp/vici-app/issues/2018)) ([b3fa014](https://github.com/ViciApp/vici-app/commit/b3fa0143567894034ac29126938cdccdf50e7095))
* **ai:** link icdc-core by its GitHub URL instead of a sibling path ([#2017](https://github.com/ViciApp/vici-app/issues/2017)) ([a91f746](https://github.com/ViciApp/vici-app/commit/a91f7466c5509b6b491534851e1a135b9a08718c))
* **retired-satellite:** record the deleted satellite and its downloaded final snapshot ([#2019](https://github.com/ViciApp/vici-app/issues/2019)) ([216f376](https://github.com/ViciApp/vici-app/commit/216f376719b461aceed710e9bb895461b59af665))
* **retired-satellite:** the final snapshot now lives in OneDrive ([#2021](https://github.com/ViciApp/vici-app/issues/2021)) ([8ff4ac9](https://github.com/ViciApp/vici-app/commit/8ff4ac9d831ce73d544295eec3e49fb449df8227))


### Miscellaneous Chores

* **icdc-core:** bump version to v0.2.0 ([#2020](https://github.com/ViciApp/vici-app/issues/2020)) ([ed08ec3](https://github.com/ViciApp/vici-app/commit/ed08ec38f72ce8fbe67cde8408a76543463a7695))


### Code Refactoring

* **declarations:** one copy of the engine bindings, at the repo root ([#2022](https://github.com/ViciApp/vici-app/issues/2022)) ([699210f](https://github.com/ViciApp/vici-app/commit/699210fd5dbc91db02feca9399604a1844617284))

## [1.8.95](https://github.com/ViciApp/vici-app/compare/v1.8.94...v1.8.95) (2026-12-05)


### Miscellaneous Chores

* **npm-deps:** bump minimatch ([#2013](https://github.com/ViciApp/vici-app/issues/2013)) ([56392c4](https://github.com/ViciApp/vici-app/commit/56392c40b286a06948f3b3d5f220da896e62eeb1))

## [1.8.94](https://github.com/ViciApp/vici-app/compare/v1.8.93...v1.8.94) (2026-12-05)


### Bug Fixes

* **landing:** the Trending banner shows a market with a picture of its own ([#2011](https://github.com/ViciApp/vici-app/issues/2011)) ([3921810](https://github.com/ViciApp/vici-app/commit/392181048032627bd95abec497816c0c499a7db1))

## [1.8.93](https://github.com/ViciApp/vici-app/compare/v1.8.92...v1.8.93) (2026-12-05)


### Bug Fixes

* **landing:** on a phone in landscape the deck card's text clears the top bar and the call bar ([#2010](https://github.com/ViciApp/vici-app/issues/2010)) ([2cf4c69](https://github.com/ViciApp/vici-app/commit/2cf4c69c3d32a877974875de6350048ae4092ff1))
* **landing:** the side gutter clears the notch and the Dynamic Island in landscape ([#2008](https://github.com/ViciApp/vici-app/issues/2008)) ([d4088b8](https://github.com/ViciApp/vici-app/commit/d4088b84d7b38f75b722ec44f2740e5a4b7cc9d6))

## [1.8.92](https://github.com/ViciApp/vici-app/compare/v1.8.91...v1.8.92) (2026-12-04)


### Bug Fixes

* **landing:** on iOS the Markets rows stay drawn while scrolling and across a width change ([#2006](https://github.com/ViciApp/vici-app/issues/2006)) ([5cdb436](https://github.com/ViciApp/vici-app/commit/5cdb43605c7bc30af5eb135a3a8f6456b6d06431))

## [1.8.91](https://github.com/ViciApp/vici-app/compare/v1.8.90...v1.8.91) (2026-12-04)


### Bug Fixes

* **landing:** a clip whose autoplay is refused starts on the next tap ([#2001](https://github.com/ViciApp/vici-app/issues/2001)) ([defa373](https://github.com/ViciApp/vici-app/commit/defa3732c601dc72e4de95baa8e08ccdbd4c3628))
* **landing:** a mostly upward swipe passes, even when it drifts sideways ([#2000](https://github.com/ViciApp/vici-app/issues/2000)) ([f44615a](https://github.com/ViciApp/vici-app/commit/f44615a47edc0b392da5b15e70707d697110d9eb))


### Performance Improvements

* **landing:** deck clips carry a keyframe every second, so the first film plays before it has fully downloaded ([#2004](https://github.com/ViciApp/vici-app/issues/2004)) ([62ae7f2](https://github.com/ViciApp/vici-app/commit/62ae7f2cb0d1af4adf01786c673fc9ba42e06722))
* **landing:** returning visitors keep the footage, portraits and fonts across deploys ([#2002](https://github.com/ViciApp/vici-app/issues/2002)) ([3d2e541](https://github.com/ViciApp/vici-app/commit/3d2e5415cb2369aa704c807ddeb42999598da8e0))
* **landing:** Safari keeps the landing clips across visits and deploys ([#2005](https://github.com/ViciApp/vici-app/issues/2005)) ([00b18d4](https://github.com/ViciApp/vici-app/commit/00b18d49c160a20c4d7f40baccff1db8aa1a1adf))
* **landing:** showing Markets restyles only the rows on screen ([#1998](https://github.com/ViciApp/vici-app/issues/1998)) ([1c47862](https://github.com/ViciApp/vici-app/commit/1c4786290ba7c4cbb2c7fa7bc952bb3109a10c9a))

## [1.8.90](https://github.com/ViciApp/vici-app/compare/v1.8.89...v1.8.90) (2026-12-03)


### Performance Improvements

* **landing:** enter Markets without a forced style pass on the whole view ([#1995](https://github.com/ViciApp/vici-app/issues/1995)) ([7040408](https://github.com/ViciApp/vici-app/commit/704040866707f8a39f24ddb85bda9d35c263d1a5))
* **market:** a chart remounted within a minute reuses its price-history read ([#1996](https://github.com/ViciApp/vici-app/issues/1996)) ([a874b3b](https://github.com/ViciApp/vici-app/commit/a874b3b78e6213919ead0e04c93dbeaafbebd7f7))

## [1.8.89](https://github.com/ViciApp/vici-app/compare/v1.8.88...v1.8.89) (2026-12-03)


### Bug Fixes

* **landing:** a swiped card keeps flying instead of freezing where it is let go ([#1993](https://github.com/ViciApp/vici-app/issues/1993)) ([4947cf8](https://github.com/ViciApp/vici-app/commit/4947cf8a521203399cf7cbfbd68a5f994ce7d94b))

## [1.8.88](https://github.com/ViciApp/vici-app/compare/v1.8.87...v1.8.88) (2026-12-03)


### Miscellaneous Chores

* **backend:** drop the battles.wager column and its sync trigger ([#1684](https://github.com/ViciApp/vici-app/issues/1684)) ([466e27a](https://github.com/ViciApp/vici-app/commit/466e27acc9c28240c4de709b874286a47903e65b))

## [1.8.87](https://github.com/ViciApp/vici-app/compare/v1.8.86...v1.8.87) (2026-12-03)


### Tests

* **e2e:** the deck's accessibility check waits out the returning hint ([#1990](https://github.com/ViciApp/vici-app/issues/1990)) ([5b36e4a](https://github.com/ViciApp/vici-app/commit/5b36e4aa7ec5d239300f75ac1423d01b1bf0461a))

## [1.8.86](https://github.com/ViciApp/vici-app/compare/v1.8.85...v1.8.86) (2026-12-03)


### Bug Fixes

* **landing:** Markets stays put when a sheet opens ([#1987](https://github.com/ViciApp/vici-app/issues/1987)) ([b8813c0](https://github.com/ViciApp/vici-app/commit/b8813c0621780b616511538b854b9267e3cee756))


### Performance Improvements

* **backend:** build the engine reader's clearing and registry actors once ([#1983](https://github.com/ViciApp/vici-app/issues/1983)) ([560c199](https://github.com/ViciApp/vici-app/commit/560c1991e1d40fc7fc6d844df145274940fc8276))


### Tests

* **e2e:** an accessibility smoke over the landing on phone and desktop ([#1988](https://github.com/ViciApp/vici-app/issues/1988)) ([be2e299](https://github.com/ViciApp/vici-app/commit/be2e2996ff7bd35b0b5faf9c5305450d0f7ba976))


### Continuous Integration

* **e2e:** the landing frames run in E2E, retaken by the bot on the pull request ([#1984](https://github.com/ViciApp/vici-app/issues/1984)) ([a686906](https://github.com/ViciApp/vici-app/commit/a6869060ad7322974f6458e2bf87e14a7127fac3))

## [1.8.85](https://github.com/ViciApp/vici-app/compare/v1.8.84...v1.8.85) (2026-12-03)


### Features

* **landing:** Create a market, a preview sheet from the Markets search ([#1951](https://github.com/ViciApp/vici-app/issues/1951)) ([e49d63d](https://github.com/ViciApp/vici-app/commit/e49d63d0b367ee59ac308665027d10392a092a6e))
* **landing:** find a sample friend's calls with @ in the Markets search ([#1957](https://github.com/ViciApp/vici-app/issues/1957)) ([d7e6155](https://github.com/ViciApp/vici-app/commit/d7e61558c3ace749b452c1e4736aa1a02fc4af9f))
* **landing:** sticky category bar, and a phone search bar that hides on scroll ([#1954](https://github.com/ViciApp/vici-app/issues/1954)) ([58360eb](https://github.com/ViciApp/vici-app/commit/58360eb34cba67d7c97951ef82a3747053aecbca))
* **landing:** the market's picture as the detail header's wallpaper ([#1949](https://github.com/ViciApp/vici-app/issues/1949)) ([cfffa5e](https://github.com/ViciApp/vici-app/commit/cfffa5e13efe448d4543549e415d4a2cde5d02e7))
* **landing:** Trending as a picture banner, larger mover thumbs and phone questions ([#1950](https://github.com/ViciApp/vici-app/issues/1950)) ([1a3c9a9](https://github.com/ViciApp/vici-app/commit/1a3c9a98b9b0ffe76192d476b164ecd1d59b377d))
* **market:** a 1D range on the price chart, in place of the 24h line under the landing's detail chart ([#1976](https://github.com/ViciApp/vici-app/issues/1976)) ([41ddc13](https://github.com/ViciApp/vici-app/commit/41ddc13c5b36a427a884f445ae4b2eaa1fdf0f03))


### Bug Fixes

* **landing:** a landing sheet takes focus and keeps Escape to itself ([#1973](https://github.com/ViciApp/vici-app/issues/1973)) ([b3ab270](https://github.com/ViciApp/vici-app/commit/b3ab270fc9c6811f64fcb4d90930bf1dcb7c759f))
* **landing:** a live room's share buttons are named by their labels ([#1977](https://github.com/ViciApp/vici-app/issues/1977)) ([0cc318a](https://github.com/ViciApp/vici-app/commit/0cc318a6ae012b65cf3f9d3ab3aed7cfba801ddb))
* **landing:** keep a called market's line on the Trending banner on wide screens ([#1974](https://github.com/ViciApp/vici-app/issues/1974)) ([c8eeafd](https://github.com/ViciApp/vici-app/commit/c8eeafdcea6e869e2ed433a08d987e6fcb36094d))


### Styles

* **landing:** fixed type, corner and timing scales, solid bars and 44px taps ([#1948](https://github.com/ViciApp/vici-app/issues/1948)) ([74d4b60](https://github.com/ViciApp/vici-app/commit/74d4b603b1f9d64010190fc14c44bec2e96840c5))
* **landing:** the card back's challenge and share take the shared tap area ([#1981](https://github.com/ViciApp/vici-app/issues/1981)) ([5a4205f](https://github.com/ViciApp/vici-app/commit/5a4205fe53149145adcb0ca08d2dc2e5a0c2a950))
* **landing:** the live room's and the create sheet's small controls take the shared tap area ([#1975](https://github.com/ViciApp/vici-app/issues/1975)) ([f29f76e](https://github.com/ViciApp/vici-app/commit/f29f76ef4122c2d9c5dca1eecb264eb3421d4d76))
* **landing:** the shared tap area reaches 44px in width as well as height ([#1978](https://github.com/ViciApp/vici-app/issues/1978)) ([3ddb7d3](https://github.com/ViciApp/vici-app/commit/3ddb7d38397a4d541026885fc2524ad3467b7cc8))


### Tests

* **e2e:** landing links lead with their card, footer sheets on both viewports ([#1972](https://github.com/ViciApp/vici-app/issues/1972)) ([5438615](https://github.com/ViciApp/vici-app/commit/5438615ca4e794cea56e82fca5b037dacbaaed87))
* **e2e:** landing Markets and its detail on phone and desktop ([#1966](https://github.com/ViciApp/vici-app/issues/1966)) ([c99d653](https://github.com/ViciApp/vici-app/commit/c99d65394cbc79ee0387603ef4488b1f6d004bbe))
* **e2e:** retake the landing visual baselines ([#1982](https://github.com/ViciApp/vici-app/issues/1982)) ([f2284dc](https://github.com/ViciApp/vici-app/commit/f2284dc89064f5096f4ca269c64b02ff9327d0ce))
* **e2e:** team sign-in session and a signed-in app smoke ([#1971](https://github.com/ViciApp/vici-app/issues/1971)) ([e16abe5](https://github.com/ViciApp/vici-app/commit/e16abe5d92ea4655c708c25ca43213b8f67793b8))
* **e2e:** the landing cover on phone and desktop ([#1969](https://github.com/ViciApp/vici-app/issues/1969)) ([e6fd7c0](https://github.com/ViciApp/vici-app/commit/e6fd7c061746e139217d5c03ae4a5b901bd24a9e))
* **e2e:** the landing deck on phone and desktop ([#1968](https://github.com/ViciApp/vici-app/issues/1968)) ([855537e](https://github.com/ViciApp/vici-app/commit/855537e5636c317c2377953ae4412f74c6b05ce3))
* **e2e:** the landing waitlist on phone and desktop ([#1965](https://github.com/ViciApp/vici-app/issues/1965)) ([18de343](https://github.com/ViciApp/vici-app/commit/18de34302c32329ef5ed39d6a36ab838caf44f6c))
* **e2e:** the landing's language on phone and desktop ([#1979](https://github.com/ViciApp/vici-app/issues/1979)) ([6f20584](https://github.com/ViciApp/vici-app/commit/6f205845f092f35dbbbe45d10a61923f64677866))
* **e2e:** the landing's live rooms on phone and desktop ([#1970](https://github.com/ViciApp/vici-app/issues/1970)) ([02c4147](https://github.com/ViciApp/vici-app/commit/02c4147f6e4f08e13e23224c5aeff51d038605e9))
* **e2e:** Turnstile and expected-failure seams ([#1952](https://github.com/ViciApp/vici-app/issues/1952)) ([83abbb8](https://github.com/ViciApp/vici-app/commit/83abbb871f4cf4ee3ded056d4ca4b3369b938ffa))


### Continuous Integration

* **e2e:** a nightly visual frames job for the landing, outside the gate ([#1980](https://github.com/ViciApp/vici-app/issues/1980)) ([31c19c1](https://github.com/ViciApp/vici-app/commit/31c19c1bca7c1ed731237a108514af7016b94642))

## [1.8.84](https://github.com/ViciApp/vici-app/compare/v1.8.83...v1.8.84) (2026-12-02)


### Features

* **landing:** dim the page under the bar while the handle capsule is open ([#1958](https://github.com/ViciApp/vici-app/issues/1958)) ([1003fbf](https://github.com/ViciApp/vici-app/commit/1003fbfdf9714cbea56ba9351153031cb6b7fb29))
* **landing:** footage pinned at the top of the live room, with a hide video button ([#1946](https://github.com/ViciApp/vici-app/issues/1946)) ([2ddfeeb](https://github.com/ViciApp/vici-app/commit/2ddfeeb4ad2a09e513a59e0547debf96b1260211))
* **landing:** one palette, one accent and a pink-red Live ([#1947](https://github.com/ViciApp/vici-app/issues/1947)) ([ab488ee](https://github.com/ViciApp/vici-app/commit/ab488eed698cad2796bf6639fb032537f1d6876e))
* **landing:** the card back's friends, challenge and share in one band ([#1959](https://github.com/ViciApp/vici-app/issues/1959)) ([b835477](https://github.com/ViciApp/vici-app/commit/b83547745a1a39fb85b270977e9c15db0f4d4773))
* **landing:** the cover holds on its call while the deck loads ([#1943](https://github.com/ViciApp/vici-app/issues/1943)) ([282e10f](https://github.com/ViciApp/vici-app/commit/282e10ffe16419e866f468984e1071896d44d88c))
* **landing:** the Dune market is labelled Sponsored as an example ([#1953](https://github.com/ViciApp/vici-app/issues/1953)) ([c1b6742](https://github.com/ViciApp/vici-app/commit/c1b674223ad15a61de6776442d9d9773991c5000))


### Bug Fixes

* **e2e:** the fake engine serves the sponsored example market ([#1961](https://github.com/ViciApp/vici-app/issues/1961)) ([1ce235b](https://github.com/ViciApp/vici-app/commit/1ce235bb3139b1a6821b0cb193b324469930e54d))
* **landing:** a failed first read keeps the deck on its film and retries ([#1942](https://github.com/ViciApp/vici-app/issues/1942)) ([1bf7723](https://github.com/ViciApp/vici-app/commit/1bf77236a1f6a05776d4f1b326c240bbbe582616))


### Performance Improvements

* **api:** rebuild the landing body each minute and its candles every five ([#1941](https://github.com/ViciApp/vici-app/issues/1941)) ([e93b3b3](https://github.com/ViciApp/vici-app/commit/e93b3b3b0953e9d6bc9a1f787f894aa00fc4345f))


### Miscellaneous Chores

* **npm-deps-dev:** bump cross-spawn from 7.0.6 to 7.1.2 ([#1960](https://github.com/ViciApp/vici-app/issues/1960)) ([547b8bb](https://github.com/ViciApp/vici-app/commit/547b8bbcfbf6ba33a84546f3799ba56b19ac0381))
* **waitlist:** update the disposable-mail domains ([#1944](https://github.com/ViciApp/vici-app/issues/1944)) ([6c05fb0](https://github.com/ViciApp/vici-app/commit/6c05fb046c387823847430d933cd5a0e1c433ab3))


### Tests

* **e2e:** a priced catalog in the fake engine ([#1955](https://github.com/ViciApp/vici-app/issues/1955)) ([d3f5c6f](https://github.com/ViciApp/vici-app/commit/d3f5c6f25be47692bdb0851697d65bc17ed2e39e))
* **e2e:** phone and desktop landing projects, run in parallel ([#1956](https://github.com/ViciApp/vici-app/issues/1956)) ([c626190](https://github.com/ViciApp/vici-app/commit/c626190a44adb7c588429e4999f553e30b5a8742))

## [1.8.83](https://github.com/ViciApp/vici-app/compare/v1.8.82...v1.8.83) (2026-12-01)


### Bug Fixes

* **landing:** the next card's clip waits for the thrown card to leave ([#1939](https://github.com/ViciApp/vici-app/issues/1939)) ([a78ef23](https://github.com/ViciApp/vici-app/commit/a78ef239ed1cc24aab50de8aa82eae062d9cad81))
* **landing:** the title cover keeps its last look until it is removed ([#1938](https://github.com/ViciApp/vici-app/issues/1938)) ([89d13e2](https://github.com/ViciApp/vici-app/commit/89d13e2d0803cd544e86149fe437accddd97b0c3))

## [1.8.82](https://github.com/ViciApp/vici-app/compare/v1.8.81...v1.8.82) (2026-12-01)


### Performance Improvements

* **api:** build the landing read at boot, not on the first visit ([#1926](https://github.com/ViciApp/vici-app/issues/1926)) ([6d986ef](https://github.com/ViciApp/vici-app/commit/6d986ef8690ed40c99634bed302ae84059772dc7))


### Miscellaneous Chores

* **npm-deps-dev:** bump @sveltejs/vite-plugin-svelte from 7.3.1 to 7.3.2 ([#1929](https://github.com/ViciApp/vici-app/issues/1929)) ([ef1e2ce](https://github.com/ViciApp/vici-app/commit/ef1e2ced7fbed7bfce81a42cd8347500dbb00760))
* **npm-deps-dev:** bump graceful-fs from 4.2.11 to 4.2.12 ([#1932](https://github.com/ViciApp/vici-app/issues/1932)) ([2a3cbc8](https://github.com/ViciApp/vici-app/commit/2a3cbc8d15e73326687594af3f71e426a42d38d7))
* **npm-deps-dev:** bump svelte-check from 4.7.7 to 4.7.8 ([#1933](https://github.com/ViciApp/vici-app/issues/1933)) ([ae44215](https://github.com/ViciApp/vici-app/commit/ae442150997de4d20cb2a68e0645444775f6c5d3))
* **npm-deps-dev:** bump typescript-eslint from 8.73.0 to 8.74.0 in the lint-kit group ([#1927](https://github.com/ViciApp/vici-app/issues/1927)) ([49fde1e](https://github.com/ViciApp/vici-app/commit/49fde1eee1732eb15c1728a2d8be9105dd5e151b))
* **npm-deps:** bump @lucide/svelte from 1.77.0 to 1.79.0 ([#1934](https://github.com/ViciApp/vici-app/issues/1934)) ([175b94a](https://github.com/ViciApp/vici-app/commit/175b94ab0c7384b45558bb5d9a025f8d674ce85b))

## [1.8.81](https://github.com/ViciApp/vici-app/compare/v1.8.80...v1.8.81) (2026-12-01)


### Features

* **api:** one cached read for the whole landing ([#1922](https://github.com/ViciApp/vici-app/issues/1922)) ([a09f655](https://github.com/ViciApp/vici-app/commit/a09f655553ce1bcc38a689c43ac158f03d275ee4))
* **landing:** the title cover passes into the first card only once the deck is up ([#1924](https://github.com/ViciApp/vici-app/issues/1924)) ([6c76562](https://github.com/ViciApp/vici-app/commit/6c76562da20316beb6d2d12ed845c7d5a8c58a0d))


### Bug Fixes

* **landing:** the cover's deck wait caps at 7 s ([#1925](https://github.com/ViciApp/vici-app/issues/1925)) ([9126942](https://github.com/ViciApp/vici-app/commit/9126942e644790b02952aa435ae60ed5a685815e))


### Performance Improvements

* **landing:** deck price refreshes land only when no finger is down ([#1921](https://github.com/ViciApp/vici-app/issues/1921)) ([d295b30](https://github.com/ViciApp/vici-app/commit/d295b30d667bf9d53753dcec0a33e816e058b1f8))
* **landing:** Markets paints after the open markets' volumes ([#1918](https://github.com/ViciApp/vici-app/issues/1918)) ([c3ee17d](https://github.com/ViciApp/vici-app/commit/c3ee17de4ffe62a4ee1cc0e6c11a87c391453231))
* **landing:** Markets reads only the open markets and refreshes only while on screen ([#1920](https://github.com/ViciApp/vici-app/issues/1920)) ([bdd8b02](https://github.com/ViciApp/vici-app/commit/bdd8b02569c56f50f56923a6e6f5309c37c4972f))
* **landing:** the deck and Markets read the landing's one endpoint ([#1923](https://github.com/ViciApp/vici-app/issues/1923)) ([a3518db](https://github.com/ViciApp/vici-app/commit/a3518db50560586f1773c8369bac5354ce233dbc))


### Miscellaneous Chores

* **icdc-core:** bump version to v0.1.9 ([#1912](https://github.com/ViciApp/vici-app/issues/1912)) ([15848ae](https://github.com/ViciApp/vici-app/commit/15848ae7d03fe773db32b0419df08803b7ed7f6a))

## [1.8.80](https://github.com/ViciApp/vici-app/compare/v1.8.79...v1.8.80) (2026-11-30)


### Bug Fixes

* **landing:** the view switch floats the still and wakes the deck after the fade ([#1917](https://github.com/ViciApp/vici-app/issues/1917)) ([8eb0cb7](https://github.com/ViciApp/vici-app/commit/8eb0cb7b91aa8c6f61f70fa6b6faf996e8e449b1))


### Performance Improvements

* **landing:** mount Markets in the background, never inside a swipe ([#1913](https://github.com/ViciApp/vici-app/issues/1913)) ([e04f510](https://github.com/ViciApp/vici-app/commit/e04f510c6587f29973d90595425add8106015fa1))
* **landing:** only the first screen of Markets rows animates in ([#1914](https://github.com/ViciApp/vici-app/issues/1914)) ([e5282af](https://github.com/ViciApp/vici-app/commit/e5282aff1f75e6f276ed45bdfc26c9ba287f2456))
* **landing:** the card underneath loads its clip in the background ([#1915](https://github.com/ViciApp/vici-app/issues/1915)) ([63cd4e2](https://github.com/ViciApp/vici-app/commit/63cd4e239f5c18d89d89e2cac317165fc54911e3))

## [1.8.79](https://github.com/ViciApp/vici-app/compare/v1.8.78...v1.8.79) (2026-11-30)


### Bug Fixes

* **landing:** real clubs and the game's name in the live rooms ([#1910](https://github.com/ViciApp/vici-app/issues/1910)) ([f46aa0e](https://github.com/ViciApp/vici-app/commit/f46aa0e2c8c63bd888bc0e48d8559ffa4cadb3ef))

## [1.8.78](https://github.com/ViciApp/vici-app/compare/v1.8.77...v1.8.78) (2026-11-30)


### Features

* **api:** serve a series' order book over HTTP ([#1899](https://github.com/ViciApp/vici-app/issues/1899)) ([9228e4b](https://github.com/ViciApp/vici-app/commit/9228e4bd0d130aa199f79ba7ecf0badaf94e282e))


### Bug Fixes

* **landing:** deck and top bar match the design ([#1902](https://github.com/ViciApp/vici-app/issues/1902)) ([716af1f](https://github.com/ViciApp/vici-app/commit/716af1f995e0bdfa1b5d34c02023ddfd5d44042d))
* **landing:** draw the board, stamps and claim in the landing palette ([#1903](https://github.com/ViciApp/vici-app/issues/1903)) ([689f5fa](https://github.com/ViciApp/vici-app/commit/689f5fae5bbc0adba862718e6731e4813611174b))
* **landing:** live rooms match the design on phones and short windows ([#1906](https://github.com/ViciApp/vici-app/issues/1906)) ([c440607](https://github.com/ViciApp/vici-app/commit/c440607537b8eee7665b1a7dc4fb2a4548f9d6b2))
* **landing:** Markets motion and details match the design ([#1904](https://github.com/ViciApp/vici-app/issues/1904)) ([0dd89b8](https://github.com/ViciApp/vici-app/commit/0dd89b8cc8fa1c6affc01b32487f32eca688e066))
* **landing:** play the first card's clip under the title cover ([#1896](https://github.com/ViciApp/vici-app/issues/1896)) ([c0c47a1](https://github.com/ViciApp/vici-app/commit/c0c47a1a829a37802851e961a3d518b774c7fa66))
* **landing:** sheets float, spring and drag like the design ([#1905](https://github.com/ViciApp/vici-app/issues/1905)) ([3be42fc](https://github.com/ViciApp/vici-app/commit/3be42fcad7092baece08f9e5622e9e5b0d0abd04))


### Performance Improvements

* **canisters:** share the agent while it is being created ([#1898](https://github.com/ViciApp/vici-app/issues/1898)) ([c5c4beb](https://github.com/ViciApp/vici-app/commit/c5c4beb8f6e262c2be7dfbddaeeddeabf973b7b7))
* **landing:** draw the title cover from the first paint ([#1908](https://github.com/ViciApp/vici-app/issues/1908)) ([a4018f7](https://github.com/ViciApp/vici-app/commit/a4018f7295797a4e34ecccdb34821d13ce350833))
* **landing:** open the landing without waiting for the session read ([#1894](https://github.com/ViciApp/vici-app/issues/1894)) ([285cec6](https://github.com/ViciApp/vici-app/commit/285cec6b4853b50a4ac49064dcd524c1bd0ce46d))
* **landing:** read the deck's markets as queries only ([#1895](https://github.com/ViciApp/vici-app/issues/1895)) ([8aef847](https://github.com/ViciApp/vici-app/commit/8aef847e86a5537caa1f64a10effb9f564cfc948))
* **markets:** read the order book from the API ([#1900](https://github.com/ViciApp/vici-app/issues/1900)) ([ec8a90d](https://github.com/ViciApp/vici-app/commit/ec8a90d3d9cda4854a292a45f014ae61332ef6cd))
* **sw:** stop pre-caching every bundle on install ([#1897](https://github.com/ViciApp/vici-app/issues/1897)) ([e45654a](https://github.com/ViciApp/vici-app/commit/e45654a9d621e6aa935676969573f4a2e736dbe1))
* **wallet:** read the VXP ledger fee from the API, drop the browser's IC agent ([#1901](https://github.com/ViciApp/vici-app/issues/1901)) ([1ff6d37](https://github.com/ViciApp/vici-app/commit/1ff6d372c2b4b1fecfa7991505cea397cdb8003c))

## [1.8.77](https://github.com/ViciApp/vici-app/compare/v1.8.76...v1.8.77) (2026-11-30)


### Bug Fixes

* **i18n:** one prediction vocabulary in every catalog, guarded by check:i18n ([#1891](https://github.com/ViciApp/vici-app/issues/1891)) ([4d962d8](https://github.com/ViciApp/vici-app/commit/4d962d8eda557e6ed12c156f5d9ae3e28cb22d1d))


### Documentation

* **legal:** say where the data is stored since the move off Juno ([#1893](https://github.com/ViciApp/vici-app/issues/1893)) ([c076a16](https://github.com/ViciApp/vici-app/commit/c076a16b24ce27837f45b2ae14cfa32baef4daa7))


### Miscellaneous Chores

* **backend:** drop the stats columns and tables nothing reads ([#1890](https://github.com/ViciApp/vici-app/issues/1890)) ([bea82ae](https://github.com/ViciApp/vici-app/commit/bea82aea8bd49f01782d20c84dc05d78b8dacb35))

## [1.8.76](https://github.com/ViciApp/vici-app/compare/v1.8.75...v1.8.76) (2026-11-30)


### ⚠ BREAKING CHANGES

* **backend:** `GET /api/v1/engine/series/:id/activity` no longer exists and answers 404. Its only caller was the app's market detail up to v1.8.69; from v1.8.70 the detail reads `POST /api/v1/engine/series/volumes` instead. A browser still running a v1.8.69 bundle gets the 404 and its detail leaves the activity figures out, as it already did on any failed read, so no caller has to migrate. A client that wants a market's activity reads `volume` and `trade_count` from `POST /api/v1/engine/series/volumes`.

### Features

* **profile:** derive points, level, achievements and standings on the server ([#1889](https://github.com/ViciApp/vici-app/issues/1889)) ([7f9c535](https://github.com/ViciApp/vici-app/commit/7f9c5359736a9c9e32801d928566a768b6f422a2))


### Bug Fixes

* **profile:** no made-up 100% accuracy before a call settles ([#1885](https://github.com/ViciApp/vici-app/issues/1885)) ([0445469](https://github.com/ViciApp/vici-app/commit/044546911107e97a2b1566a46f1c2b6bc0b2d013))


### Code Refactoring

* **backend:** drop the unused market activity read ([#1888](https://github.com/ViciApp/vici-app/issues/1888)) ([523c291](https://github.com/ViciApp/vici-app/commit/523c2916375d73424719383e89fe610691e0f9f6))
* **backend:** stop reading the stats storage nothing writes ([#1887](https://github.com/ViciApp/vici-app/issues/1887)) ([4b5ba13](https://github.com/ViciApp/vici-app/commit/4b5ba13984d1e75c80e8a6c458d3c397fa590ff8))

## [1.8.75](https://github.com/ViciApp/vici-app/compare/v1.8.74...v1.8.75) (2026-11-30)


### Features

* **market:** Give the gaming macro a gaming-other catch-all ([#1881](https://github.com/ViciApp/vici-app/issues/1881)) ([a69d2eb](https://github.com/ViciApp/vici-app/commit/a69d2ebd63e9f668ffcc848f656d1e8a090cc8ea))


### Bug Fixes

* **copy:** German settle timers in the short noun form ([#1880](https://github.com/ViciApp/vici-app/issues/1880)) ([1c33ad3](https://github.com/ViciApp/vici-app/commit/1c33ad36705edff7e5a563dcf4454478326d23e6))
* **i18n:** complete pt-BR so nothing falls back to pt-PT ([#1882](https://github.com/ViciApp/vici-app/issues/1882)) ([6c86b0f](https://github.com/ViciApp/vici-app/commit/6c86b0f239629c10895c05bf129cd2aa70bb93ac))
* **profile:** derive the performance figures and Dash stats from settled history ([#1883](https://github.com/ViciApp/vici-app/issues/1883)) ([41fb192](https://github.com/ViciApp/vici-app/commit/41fb1927ef8735a51d52aef70fa12ed34f52fb93))

## [1.8.74](https://github.com/ViciApp/vici-app/compare/v1.8.73...v1.8.74) (2026-11-29)


### Bug Fixes

* **copy:** final v3 sweep, German Vorhersage, one word per locale ([#1879](https://github.com/ViciApp/vici-app/issues/1879)) ([56fa5c3](https://github.com/ViciApp/vici-app/commit/56fa5c382da786f49c371d27d16670a9146cae1f))
* **copy:** flow, card and trade copy in the v3 voice ([#1871](https://github.com/ViciApp/vici-app/issues/1871)) ([95fde9f](https://github.com/ViciApp/vici-app/commit/95fde9f6778a94398a91ade267b733406a2d1e21))
* **i18n:** catch-all micro labels follow their macro ([#1876](https://github.com/ViciApp/vici-app/issues/1876)) ([d625e20](https://github.com/ViciApp/vici-app/commit/d625e20b0fe3cac35e0c9e46ffdf830ed5ed6830))


### Code Refactoring

* **frontend:** drop the last exports the retired satellite left ([#1877](https://github.com/ViciApp/vici-app/issues/1877)) ([1ee8bc3](https://github.com/ViciApp/vici-app/commit/1ee8bc37e460b08a35d81b117a8b8b53fd2decbd))

## [1.8.73](https://github.com/ViciApp/vici-app/compare/v1.8.72...v1.8.73) (2026-11-29)


### Features

* **landing:** taglines count the days left, worded as the landing design ([#1866](https://github.com/ViciApp/vici-app/issues/1866)) ([8e75131](https://github.com/ViciApp/vici-app/commit/8e7513147a42211fd0049894c4d348b85047ad45))
* **market:** a market shows its cover picture from the registry banner ([#1861](https://github.com/ViciApp/vici-app/issues/1861)) ([710865e](https://github.com/ViciApp/vici-app/commit/710865e306d394fc3468f976b21bb1b1bbb370af))
* **markets:** the landing's category labels across the app, with Gaming and Art ([#1863](https://github.com/ViciApp/vici-app/issues/1863)) ([d485766](https://github.com/ViciApp/vici-app/commit/d4857667c3f592a31e8b5b85d0647c0104a40580))


### Bug Fixes

* **backend:** account delete cancels open orders on the server ([#1862](https://github.com/ViciApp/vici-app/issues/1862)) ([f901c8e](https://github.com/ViciApp/vici-app/commit/f901c8e061af1530db67c226c28bfd6b72576475))
* **backend:** leaderboard and rank reads honour the leaderboard opt-out ([#1858](https://github.com/ViciApp/vici-app/issues/1858)) ([5f740a0](https://github.com/ViciApp/vici-app/commit/5f740a0bcd9659758334ba20bba80aec8d613304))
* **copy:** help, inbox and the rest in the v3 voice ([#1873](https://github.com/ViciApp/vici-app/issues/1873)) ([da819fc](https://github.com/ViciApp/vici-app/commit/da819fca317b5e7a5f4a7c5b8853985a1a69d239))
* **copy:** leagues, battles, invites and challenges in the v3 voice ([#1874](https://github.com/ViciApp/vici-app/issues/1874)) ([4c65d1a](https://github.com/ViciApp/vici-app/commit/4c65d1aa44ee281cd75e6da8e74105f3c3c6a1f2))
* **copy:** market in the v3 voice ([#1868](https://github.com/ViciApp/vici-app/issues/1868)) ([9f883e7](https://github.com/ViciApp/vici-app/commit/9f883e7bcd523e5ac4f974ae348e17afe8acc5c6))
* **copy:** profile, achievements and menagerie in the v3 voice ([#1869](https://github.com/ViciApp/vici-app/issues/1869)) ([f21959c](https://github.com/ViciApp/vici-app/commit/f21959cc324403ee98d925600504cdbbcaf94fc8))
* **copy:** settings and account in the v3 voice ([#1867](https://github.com/ViciApp/vici-app/issues/1867)) ([0d35e85](https://github.com/ViciApp/vici-app/commit/0d35e85be1c9772c3230ea9aa1b2f49f4b2e253e))
* **copy:** wallet and onboarding in the v3 voice ([#1872](https://github.com/ViciApp/vici-app/issues/1872)) ([ddcf23f](https://github.com/ViciApp/vici-app/commit/ddcf23fa98195382fe44ff4a9235e7b3fc42eccc))
* **copy:** worlds, arena, leaderboard and tournament in the v3 voice ([#1875](https://github.com/ViciApp/vici-app/issues/1875)) ([c3a716c](https://github.com/ViciApp/vici-app/commit/c3a716c880484d21edd68223c0dee6fbcb807054))
* **portfolio:** show the viewer's global rank in the hero ([#1860](https://github.com/ViciApp/vici-app/issues/1860)) ([db01d4b](https://github.com/ViciApp/vici-app/commit/db01d4ba0e7f412dd3b92b6487d4c4ff44b99a4e))


### Documentation

* **brand:** the v3 voice for the whole app, Dash first ([#1864](https://github.com/ViciApp/vici-app/issues/1864)) ([e1e835b](https://github.com/ViciApp/vici-app/commit/e1e835bb0432a6884f5c1f9ecd8a06047012bd2d))


### Code Refactoring

* **frontend:** drop the types and helpers only the retired satellite read ([#1859](https://github.com/ViciApp/vici-app/issues/1859)) ([d6f386a](https://github.com/ViciApp/vici-app/commit/d6f386a4a2973ac4efd3fe2ef7a1fb5d2e37130c))
* **market:** macro ids economics and sport, matching their labels ([#1870](https://github.com/ViciApp/vici-app/issues/1870)) ([1df6254](https://github.com/ViciApp/vici-app/commit/1df625442c3c69a8402b9ca010f25d0b389e600b))

## [1.8.72](https://github.com/ViciApp/vici-app/compare/v1.8.71...v1.8.72) (2026-11-29)


### Bug Fixes

* **i18n:** category, Yes / No and Why now labels in the viewer's language ([#1856](https://github.com/ViciApp/vici-app/issues/1856)) ([5852432](https://github.com/ViciApp/vici-app/commit/585243291659863687d85fe938057822ba566a32))

## [1.8.71](https://github.com/ViciApp/vici-app/compare/v1.8.70...v1.8.71) (2026-11-29)


### Bug Fixes

* **landing:** Challenge a friend chip keeps no hover tint after a tap ([#1852](https://github.com/ViciApp/vici-app/issues/1852)) ([25bc2df](https://github.com/ViciApp/vici-app/commit/25bc2dfb3bda97a02f9c9efc2a39173ea51c7f11))
* **landing:** invented clubs and no game name in the live rooms ([#1851](https://github.com/ViciApp/vici-app/issues/1851)) ([b134b34](https://github.com/ViciApp/vici-app/commit/b134b3429c48aa1957408e3783fef95f16ec8d1f))
* **share:** share card localized and in sentence case, small labels at 11px ([#1855](https://github.com/ViciApp/vici-app/issues/1855)) ([4b131ee](https://github.com/ViciApp/vici-app/commit/4b131ee3fc971f5c449707e16e880512c5e40a31))


### Code Refactoring

* **satellite:** drop what is left of the retired Juno satellite ([#1854](https://github.com/ViciApp/vici-app/issues/1854)) ([0811b6f](https://github.com/ViciApp/vici-app/commit/0811b6f37908e5acd829ad972e9f65d66175d4a2))

## [1.8.70](https://github.com/ViciApp/vici-app/compare/v1.8.69...v1.8.70) (2026-11-29)


### Features

* **i18n:** start everyone in English, drop browser-language detection ([#1848](https://github.com/ViciApp/vici-app/issues/1848)) ([25cb8df](https://github.com/ViciApp/vici-app/commit/25cb8df7d6eb8f955fd9c966e633e16263d91f65))
* **landing:** Challenge a friend in the Markets detail ([#1834](https://github.com/ViciApp/vici-app/issues/1834)) ([53a5e7a](https://github.com/ViciApp/vici-app/commit/53a5e7ab56baa58313728a19249f879bc51c6c6c))
* **landing:** footer sheets for Contact, Terms and Privacy, docked at the bottom, contact on vici.app ([#1846](https://github.com/ViciApp/vici-app/issues/1846)) ([91f305e](https://github.com/ViciApp/vici-app/commit/91f305e32dee61df82e18f5665f61385dfa7e3d9))
* **landing:** Live chip, Live now rail and upcoming events in Markets ([#1832](https://github.com/ViciApp/vici-app/issues/1832)) ([4940250](https://github.com/ViciApp/vici-app/commit/4940250124e9eb0937adfc920729d31be563e5b1))
* **landing:** Moments, receipts, the squad table and the result card in the live room ([#1836](https://github.com/ViciApp/vici-app/issues/1836)) ([4748565](https://github.com/ViciApp/vici-app/commit/4748565354fa7c6906d1ff7856ae485289bb7000))
* **landing:** sample friends with portraits on cards, rows, lead and detail ([#1816](https://github.com/ViciApp/vici-app/issues/1816)) ([f2e035e](https://github.com/ViciApp/vici-app/commit/f2e035ea42a91c7f425197a24016be5448028ca9))
* **landing:** the esports live replay with sample footage ([#1837](https://github.com/ViciApp/vici-app/issues/1837)) ([228c5bc](https://github.com/ViciApp/vici-app/commit/228c5bc2d9cd9469110bf97f4c71fc1dfd9dc802))
* **landing:** the live room in the Markets detail container, its graph and the expanded room ([#1835](https://github.com/ViciApp/vici-app/issues/1835)) ([fdb89b4](https://github.com/ViciApp/vici-app/commit/fdb89b434880f7309e0887c3289425a93dc89658))
* **landing:** total volume and predictions in the market detail, hidden when untraded ([#1845](https://github.com/ViciApp/vici-app/issues/1845)) ([2613da9](https://github.com/ViciApp/vici-app/commit/2613da9bae7bec8655462baaf8514823ff58142b))
* **web:** serve a coming-soon page at vici.app ([#1847](https://github.com/ViciApp/vici-app/issues/1847)) ([ccea490](https://github.com/ViciApp/vici-app/commit/ccea49052bc3e87571e418fe608ebcd06cd97a44))


### Documentation

* **retired-satellite:** note the kept custom domain and the ended cockpit feed ([#1843](https://github.com/ViciApp/vici-app/issues/1843)) ([17f4b0a](https://github.com/ViciApp/vici-app/commit/17f4b0a08ee3f875fbbbd85e22cb121e51b015df))
* **retired-satellite:** record the stopped satellite and vici.market on Fly ([#1841](https://github.com/ViciApp/vici-app/issues/1841)) ([22e9d00](https://github.com/ViciApp/vici-app/commit/22e9d00be88dc505db9cf21e262e2e119c2e8654))


### Miscellaneous Chores

* **seo:** name vici.app as the shell's only origin ([#1842](https://github.com/ViciApp/vici-app/issues/1842)) ([899b234](https://github.com/ViciApp/vici-app/commit/899b2343ee76facf964431b0e11bb0696429807f))


### Code Refactoring

* **design:** small labels in sentence case, as landing v3 ([#1844](https://github.com/ViciApp/vici-app/issues/1844)) ([dee1f08](https://github.com/ViciApp/vici-app/commit/dee1f0844cb4f1ec6999701505b98cb1fd4e68da))


### Continuous Integration

* **deploy:** one deploy workflow, every release to staging.vici.app, vici.app by hand ([#1849](https://github.com/ViciApp/vici-app/issues/1849)) ([58b4c0d](https://github.com/ViciApp/vici-app/commit/58b4c0d9074f303dd3f9349b44f4a600b3b5cff2))

## [1.8.69](https://github.com/ViciApp/vici-app/compare/v1.8.68...v1.8.69) (2026-11-29)


### ⚠ BREAKING CHANGES

* **flow:** the swipe up is PASS in code and analytics, not SKIP ([#1830](https://github.com/ViciApp/vici-app/issues/1830))

### Features

* **backend:** public read of a market's 24 hour volume and callers ([#1810](https://github.com/ViciApp/vici-app/issues/1810)) ([b7cc501](https://github.com/ViciApp/vici-app/commit/b7cc501b8ed157c345dad622e8e7ac449d4e6e99))
* **challenge:** Challenge a friend action, share sheet and answer card ([#1776](https://github.com/ViciApp/vici-app/issues/1776)) ([6cf1ab1](https://github.com/ViciApp/vici-app/commit/6cf1ab1bd964fe98e856f2a776cd3aa61128fd60))
* **landing:** activity line in the market detail: volume, 24 hours, callers ([#1815](https://github.com/ViciApp/vici-app/issues/1815)) ([581f931](https://github.com/ViciApp/vici-app/commit/581f9319b1325d374d60df90180ae5eef5d83c16))
* **landing:** footer, How it works and Investors sheets, page meta ([#1825](https://github.com/ViciApp/vici-app/issues/1825)) ([97c22e4](https://github.com/ViciApp/vici-app/commit/97c22e44c868023c465a0c65b2e07698722446d4))
* **landing:** one Markets detail container on every layout ([#1833](https://github.com/ViciApp/vici-app/issues/1833)) ([873232d](https://github.com/ViciApp/vici-app/commit/873232d3f6b024aaecc064aa0e0d307063e93ec1))
* **landing:** open a first visit on the title cover ([#1826](https://github.com/ViciApp/vici-app/issues/1826)) ([896aea9](https://github.com/ViciApp/vici-app/commit/896aea962a2a0ecd2541401ed7d928a96740d6d8))
* **landing:** passes lead into Markets and the deck's card back is trimmed ([#1831](https://github.com/ViciApp/vici-app/issues/1831)) ([911ced8](https://github.com/ViciApp/vici-app/commit/911ced8c4a11ee6eab863481fbfa909fcb8ccfb6))
* **landing:** rework the Markets overview ([#1824](https://github.com/ViciApp/vici-app/issues/1824)) ([22c7904](https://github.com/ViciApp/vici-app/commit/22c7904ca9cfcf01a79a2ae10e0cf16094d576f8))
* **landing:** scroll the Markets category bar when it overflows ([#1828](https://github.com/ViciApp/vici-app/issues/1828)) ([fb94545](https://github.com/ViciApp/vici-app/commit/fb945453ed3ac7228ec40e7ef12f3feb64e3755a))
* **web:** redirect vici.market to the vici.app landing ([#1839](https://github.com/ViciApp/vici-app/issues/1839)) ([4f35b22](https://github.com/ViciApp/vici-app/commit/4f35b22a92c0fa42b1e62bcb76eb81e9bf58430f))


### Bug Fixes

* **market:** load a price chart's history once per series, not on every price refresh ([#1827](https://github.com/ViciApp/vici-app/issues/1827)) ([b64d9e0](https://github.com/ViciApp/vici-app/commit/b64d9e0e2f66052c1eb2c99e351b429bb67b1f08))
* **words:** day-first English settle date, side words never in capitals, Dash rows fit a phone ([#1829](https://github.com/ViciApp/vici-app/issues/1829)) ([0f525e9](https://github.com/ViciApp/vici-app/commit/0f525e934b86c70bdd8d860b30159d2381c01b67))


### Documentation

* **ai:** mark the challenge links API, app action and landing specs implemented ([#1823](https://github.com/ViciApp/vici-app/issues/1823)) ([934d3bb](https://github.com/ViciApp/vici-app/commit/934d3bb75b51de7514c9e112bc6149a439857ce1))
* **ai:** mark the challenge links preview spec implemented ([#1802](https://github.com/ViciApp/vici-app/issues/1802)) ([fe0b1ef](https://github.com/ViciApp/vici-app/commit/fe0b1ef5c49a4df5e4a6da06bfb55fedc0a5eb74))
* **ai:** note the team gate in the waitlist admission spec ([#1805](https://github.com/ViciApp/vici-app/issues/1805)) ([881f05c](https://github.com/ViciApp/vici-app/commit/881f05c60df0d026d815f9d226d85eb7eb0abf87))
* **retired-satellite:** record the sign-in lock, the final snapshot and the copy change ([#1808](https://github.com/ViciApp/vici-app/issues/1808)) ([2a3257f](https://github.com/ViciApp/vici-app/commit/2a3257f82fc534a21e4c30d3c87527cc8f27742a))


### Miscellaneous Chores

* **app:** remove the last Juno config and the cutover runbook ([#1807](https://github.com/ViciApp/vici-app/issues/1807)) ([e28822c](https://github.com/ViciApp/vici-app/commit/e28822c6bd0cb4ca7bffea54aaf6e24b21512798))
* **backend:** drop the legacy migration tables and the provisional flag ([#1804](https://github.com/ViciApp/vici-app/issues/1804)) ([a51f593](https://github.com/ViciApp/vici-app/commit/a51f593ba0a4879f015444871793003804dd2708))
* **npm-deps-dev:** bump @eslint-community/regexpp from 4.12.2 to 4.12.4 ([#1812](https://github.com/ViciApp/vici-app/issues/1812)) ([65c34e3](https://github.com/ViciApp/vici-app/commit/65c34e35787fc49d96f4ede805f9276cd8e65285))
* **npm-deps-dev:** bump comment-parser from 1.4.8 to 1.4.11 ([#1818](https://github.com/ViciApp/vici-app/issues/1818)) ([9eeb8b3](https://github.com/ViciApp/vici-app/commit/9eeb8b364c160d63dfb957037b3ed55b28f72c3b))
* **npm-deps-dev:** bump cookie from 2.0.1 to 2.0.2 ([#1821](https://github.com/ViciApp/vici-app/issues/1821)) ([56ee882](https://github.com/ViciApp/vici-app/commit/56ee88247cae8155023dccfc2be9443482f1001c))
* **npm-deps-dev:** bump eslint-plugin-local-rules from 3.0.2 to 3.0.6 ([#1819](https://github.com/ViciApp/vici-app/issues/1819)) ([51f6318](https://github.com/ViciApp/vici-app/commit/51f6318c1ecc0d39408e7604c847fd1bd8990bf3))
* **npm-deps-dev:** bump napi-postinstall from 0.3.7 to 0.3.8 ([#1814](https://github.com/ViciApp/vici-app/issues/1814)) ([0f5625e](https://github.com/ViciApp/vici-app/commit/0f5625ea92a94b2ca87c9c3f0685ea6ef09d70ae))
* **npm-deps-dev:** bump source-map-js from 1.2.2 to 1.2.4 ([#1822](https://github.com/ViciApp/vici-app/issues/1822)) ([32f69fc](https://github.com/ViciApp/vici-app/commit/32f69fc9527c38ed20d51ff1a1f94036fc3ef4a2))
* **npm-deps-dev:** bump tslib from 2.8.1 to 2.9.1 ([#1811](https://github.com/ViciApp/vici-app/issues/1811)) ([5d8288e](https://github.com/ViciApp/vici-app/commit/5d8288e1365f470a26136254256452012a0c7062))
* **npm-deps-dev:** bump vite from 8.3.5 to 8.3.8 ([#1813](https://github.com/ViciApp/vici-app/issues/1813)) ([4d22707](https://github.com/ViciApp/vici-app/commit/4d22707dd856ee37a2567cc888faef77ce878c77))
* **waitlist:** fill the disposable-mail domain list ([#1801](https://github.com/ViciApp/vici-app/issues/1801)) ([71b69a8](https://github.com/ViciApp/vici-app/commit/71b69a87f439a81d917331c6b10b1e2d3bdf5118))


### Code Refactoring

* **flow:** the swipe up is PASS in code and analytics, not SKIP ([#1830](https://github.com/ViciApp/vici-app/issues/1830)) ([f2dbc6d](https://github.com/ViciApp/vici-app/commit/f2dbc6d51fea322b2e90b66beb8153483dcd6964))


### Tests

* **e2e:** pin the market detail's unknown price and chart end states ([#1803](https://github.com/ViciApp/vici-app/issues/1803)) ([7ab06eb](https://github.com/ViciApp/vici-app/commit/7ab06ebd52200d5eb74f1b6646f7761cc9d743b6))


### Continuous Integration

* **fly-deploy:** read the Fly tokens from FLY_API_TOKEN_BACKEND and FLY_API_TOKEN_WEB ([#1838](https://github.com/ViciApp/vici-app/issues/1838)) ([bc61630](https://github.com/ViciApp/vici-app/commit/bc61630a1ff7948946cdd439c19ac77144d096fa))
* **web-image:** report the required check as web-image-pass ([#1806](https://github.com/ViciApp/vici-app/issues/1806)) ([9e1499e](https://github.com/ViciApp/vici-app/commit/9e1499e507624c99a3f04bbfd05bfa0f4c1684db))

## [1.8.68](https://github.com/ViciApp/vici-app/compare/v1.8.67...v1.8.68) (2026-11-29)


### ⚠ BREAKING CHANGES

* **auth:** `GET /api/v1/admin/legacy-adoption-conflicts` and the `legacy_account_pending` sign-in refusal (OAuth `/signin?e=legacy`) are removed.
* **app:** drop the web2 qualifier now that there is one app ([#1771](https://github.com/ViciApp/vici-app/issues/1771))
* **app:** remove the legacy satellite app ([#1767](https://github.com/ViciApp/vici-app/issues/1767))
* **backend:** the `etl:*` and `cutover:*` backend package scripts are removed.

### Features

* **auth:** team-only sign-in in the app ([#1789](https://github.com/ViciApp/vici-app/issues/1789)) ([f94b42b](https://github.com/ViciApp/vici-app/commit/f94b42b44d06136bc85d800d4347dd3afd6b9000))
* **auth:** team-only sign-in on the API ([#1787](https://github.com/ViciApp/vici-app/issues/1787)) ([0249980](https://github.com/ViciApp/vici-app/commit/0249980566dde25b64d15e778a3da4502e068128))
* **brand:** render every DOM wordmark through Logo ([#1782](https://github.com/ViciApp/vici-app/issues/1782)) ([c1ff1ce](https://github.com/ViciApp/vici-app/commit/c1ff1ce267b8af93162f5402bf488c82b4a8e02a))
* **brand:** set app headings in the headline face ([#1781](https://github.com/ViciApp/vici-app/issues/1781)) ([d6dcf6d](https://github.com/ViciApp/vici-app/commit/d6dcf6db1e28c4507f9a85d29d4ce83fc6d1824c))
* **brand:** set figures in the text face with tabular figures ([#1780](https://github.com/ViciApp/vici-app/issues/1780)) ([98ac507](https://github.com/ViciApp/vici-app/commit/98ac50771f4fd7d6e9f997b69d5cd0ce5dd1a43a))
* **copy:** Yes / No / Pass, 24h and Settles across the app ([#1777](https://github.com/ViciApp/vici-app/issues/1777)) ([ad6c436](https://github.com/ViciApp/vici-app/commit/ad6c436a3d13717a8662e10991a139a0dca4f1e5))
* **cutover:** lock sign-in on the legacy satellite at shutdown ([#1785](https://github.com/ViciApp/vici-app/issues/1785)) ([e4a0f38](https://github.com/ViciApp/vici-app/commit/e4a0f38a6c5763a2b023997f26816c1f78d7cb63))
* **landing:** one share link and the landing's Markets for signed-out visitors ([#1775](https://github.com/ViciApp/vici-app/issues/1775)) ([73bc246](https://github.com/ViciApp/vici-app/commit/73bc2464e2fba9c52867a480f97898046d979865))
* **landing:** one signed-out funnel into the claim capsule, guest Flow retired ([#1783](https://github.com/ViciApp/vici-app/issues/1783)) ([569ad49](https://github.com/ViciApp/vici-app/commit/569ad494baf94556332821c27438180956d78701))
* **landing:** open challenge links on the challenged market ([#1778](https://github.com/ViciApp/vici-app/issues/1778)) ([56ab744](https://github.com/ViciApp/vici-app/commit/56ab74482bafbb5d433091cfa293e70302189f80))
* **market:** one price chart for the market detail page and the landing ([#1772](https://github.com/ViciApp/vici-app/issues/1772)) ([103bbad](https://github.com/ViciApp/vici-app/commit/103bbad4a4677659a9972314ae98d372e1f556e5))
* **waitlist:** reserve a handle in one step from the landing ([#1790](https://github.com/ViciApp/vici-app/issues/1790)) ([7063b59](https://github.com/ViciApp/vici-app/commit/7063b597711282aea18d6ed09f832f080fb0f930))
* **waitlist:** reserve a handle with a verified email ([#1779](https://github.com/ViciApp/vici-app/issues/1779)) ([417c64b](https://github.com/ViciApp/vici-app/commit/417c64bf8772e934767c087b0d341b599e8d5138))
* **waitlist:** wire the landing capsule to the one-step waitlist ([#1774](https://github.com/ViciApp/vici-app/issues/1774)) ([14bc0e3](https://github.com/ViciApp/vici-app/commit/14bc0e32a8f91072fc79e6feb2485f24b7bb421a))
* **web:** server-rendered link preview for challenge links ([#1773](https://github.com/ViciApp/vici-app/issues/1773)) ([f93e419](https://github.com/ViciApp/vici-app/commit/f93e419e04dc771c70b19da26a9465ca87f3a054))


### Bug Fixes

* **auth:** drop a web2 shell hydration the session has moved past ([#1676](https://github.com/ViciApp/vici-app/issues/1676)) ([9bbb587](https://github.com/ViciApp/vici-app/commit/9bbb587c2f0111a9f84c51d7df4e1511479c6707))
* **auth:** sweep expired sessions and one-time codes ([#1687](https://github.com/ViciApp/vici-app/issues/1687)) ([6c8e948](https://github.com/ViciApp/vici-app/commit/6c8e948518447b83f079ae021b9c5748a58d6922))
* **backend:** answer client input Postgres refuses with a 400, not a 500 ([#1682](https://github.com/ViciApp/vici-app/issues/1682)) ([440817f](https://github.com/ViciApp/vici-app/commit/440817f68cf63dcd6dee99eb77080e40988a8791))
* **frontend:** claim handoff navigates the tab it pre-opens ([#1678](https://github.com/ViciApp/vici-app/issues/1678)) ([141509c](https://github.com/ViciApp/vici-app/commit/141509cb3198a4c3f4eb6ba3a4eb445190802091))
* **leagues:** keep the league owner's member row as owner ([#1688](https://github.com/ViciApp/vici-app/issues/1688)) ([a378e34](https://github.com/ViciApp/vici-app/commit/a378e34588af4ef20148faf50700f38f93b7d0fa))
* **leagues:** lock the league row before an owner check ([#1695](https://github.com/ViciApp/vici-app/issues/1695)) ([9db6648](https://github.com/ViciApp/vici-app/commit/9db66489990dc9023af77388f9500c5247a4cb07))
* **leagues:** make the invite-code join idempotent under concurrent joins ([#1692](https://github.com/ViciApp/vici-app/issues/1692)) ([9a04a60](https://github.com/ViciApp/vici-app/commit/9a04a6064c26872fe39d30a6746b57ef06eb221b))
* **legacy:** present vici.app as a new product on the shutdown screen ([#1784](https://github.com/ViciApp/vici-app/issues/1784)) ([52d6a67](https://github.com/ViciApp/vici-app/commit/52d6a674d8bf52c7a9e5612d9eaae31ba1e68c73))
* **satellite:** purge a deleted account in bounded calls ([#1681](https://github.com/ViciApp/vici-app/issues/1681)) ([36b7784](https://github.com/ViciApp/vici-app/commit/36b7784356a2b905df72f478d306e76668b972a9))
* **wallet:** read a clearing settlement as its signed net cashflow ([#1680](https://github.com/ViciApp/vici-app/issues/1680)) ([8eace36](https://github.com/ViciApp/vici-app/commit/8eace36732b22ff1dc07e0d3f153a7be377d8aa9))


### Documentation

* **ai:** link the icdc-core follow-up of the call-size spec ([#1768](https://github.com/ViciApp/vici-app/issues/1768)) ([a9c87a8](https://github.com/ViciApp/vici-app/commit/a9c87a803b9ad129ac667a88ba63f95039fc5f66))


### Miscellaneous Chores

* **backend-deps:** bump @icp-sdk/canisters from 4.0.0 to 4.1.0 in /backend ([#1751](https://github.com/ViciApp/vici-app/issues/1751)) ([533921d](https://github.com/ViciApp/vici-app/commit/533921d75382a33a5bad762302ddfa15af2efceb))
* **backend:** remove the legacy user data migration scripts ([#1786](https://github.com/ViciApp/vici-app/issues/1786)) ([137f0b8](https://github.com/ViciApp/vici-app/commit/137f0b8a5e04887964440e78fb4bd392ba17ee19))
* **npm-deps-dev:** bump @types/node from 26.6.5 to 26.6.6 ([#1791](https://github.com/ViciApp/vici-app/issues/1791)) ([23a5c5f](https://github.com/ViciApp/vici-app/commit/23a5c5f600b4799d1e65f2275bf1a4adff6e3728))
* **npm-deps-dev:** bump enhanced-resolve from 5.24.5 to 5.27.0 ([#1795](https://github.com/ViciApp/vici-app/issues/1795)) ([55b1f79](https://github.com/ViciApp/vici-app/commit/55b1f7902f3b078ae899b1352553d72c5ab7eef9))
* **npm-deps-dev:** bump postcss from 8.5.31 to 8.5.33 ([#1800](https://github.com/ViciApp/vici-app/issues/1800)) ([eb9fe18](https://github.com/ViciApp/vici-app/commit/eb9fe180d6f00c999bc3caf24699c8ac2068d381))
* **npm-deps-dev:** bump postcss-selector-parser from 7.1.7 to 7.2.1 ([#1798](https://github.com/ViciApp/vici-app/issues/1798)) ([7819beb](https://github.com/ViciApp/vici-app/commit/7819beb5dd59e99b5525959050c487ab8f3944cc))
* **npm-deps-dev:** bump prettier from 3.9.10 to 3.10.1 ([#1797](https://github.com/ViciApp/vici-app/issues/1797)) ([aae70f7](https://github.com/ViciApp/vici-app/commit/aae70f762f6e599e63c8d603ecf1477e364adbea))
* **npm-deps-dev:** bump semver from 7.8.5 to 7.8.6 ([#1792](https://github.com/ViciApp/vici-app/issues/1792)) ([1cff1b9](https://github.com/ViciApp/vici-app/commit/1cff1b912df2442c8525ddfcef257f6357e9714e))
* **npm-deps-dev:** bump svelte from 5.57.2 to 5.59.1 ([#1796](https://github.com/ViciApp/vici-app/issues/1796)) ([6d23e6c](https://github.com/ViciApp/vici-app/commit/6d23e6c17acc2f752c2bc185d4c69b775073ce0f))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 3 updates ([#1749](https://github.com/ViciApp/vici-app/issues/1749)) ([b4bb481](https://github.com/ViciApp/vici-app/commit/b4bb481fb5efd136f523db268584ec96e39d274c))
* **npm-deps-dev:** bump vitefu from 1.1.3 to 1.1.4 ([#1794](https://github.com/ViciApp/vici-app/issues/1794)) ([f62efd3](https://github.com/ViciApp/vici-app/commit/f62efd3a44f7a9a39f06a541beab8b075582da31))
* **npm-deps:** bump @jridgewell/resolve-uri from 3.1.2 to 3.1.3 ([#1793](https://github.com/ViciApp/vici-app/issues/1793)) ([65ce0f0](https://github.com/ViciApp/vici-app/commit/65ce0f02e9512368d0e3f56227b496cb7635416d))
* **npm-deps:** bump @types/estree from 1.0.9 to 1.0.11 ([#1799](https://github.com/ViciApp/vici-app/issues/1799)) ([7b1642a](https://github.com/ViciApp/vici-app/commit/7b1642a77085fc85872c4a8b914bbba58e28ca69))


### Code Refactoring

* **app:** drop the web2 qualifier now that there is one app ([#1771](https://github.com/ViciApp/vici-app/issues/1771)) ([5425daf](https://github.com/ViciApp/vici-app/commit/5425daf38fb0a291db90e9dffd67b61d91a8d460))
* **app:** remove the legacy satellite app ([#1767](https://github.com/ViciApp/vici-app/issues/1767)) ([9082f32](https://github.com/ViciApp/vici-app/commit/9082f320fa62da9981585cfb8d1f1e42ed166815))
* **auth:** remove legacy account adoption and the legacy sign-in hold ([#1788](https://github.com/ViciApp/vici-app/issues/1788)) ([c641d09](https://github.com/ViciApp/vici-app/commit/c641d094089ac5e88616c9f8fbd10a77bfdadce7))


### Tests

* **e2e:** wait for the markets board to load instead of an unbounded networkidle ([#1700](https://github.com/ViciApp/vici-app/issues/1700)) ([d57dbf3](https://github.com/ViciApp/vici-app/commit/d57dbf3f44219ee1a80d4432bad99c40b3acb337))
* **satellite:** cover the tournament prize claim paths through the satellite host ([#1673](https://github.com/ViciApp/vici-app/issues/1673)) ([ed2fde4](https://github.com/ViciApp/vici-app/commit/ed2fde4f768d4e9b287d00b97a7a47db67fe6b2a))


### Continuous Integration

* **backend-deps:** repair the Dependabot lockfile without checking out the pull request ([#1671](https://github.com/ViciApp/vici-app/issues/1671)) ([e3a4d59](https://github.com/ViciApp/vici-app/commit/e3a4d59c8effee2a9864b647a97f1dbc398585a1))

## [1.8.67](https://github.com/ViciApp/vici-app/compare/v1.8.66...v1.8.67) (2026-11-27)


### Features

* **auth:** bot-protect email sign-in code requests ([#1727](https://github.com/ViciApp/vici-app/issues/1727)) ([0b65d4c](https://github.com/ViciApp/vici-app/commit/0b65d4cc9fad7c946c6d73fcee9d39a3c4cce1c0))
* **backend:** add the cutover handover scripts ([#1766](https://github.com/ViciApp/vici-app/issues/1766)) ([1cbbdaa](https://github.com/ViciApp/vici-app/commit/1cbbdaa92aa834a4061bad017b8dd6961332b58a))
* **brand:** self-host Bricolage Grotesque and Anton display faces ([#1724](https://github.com/ViciApp/vici-app/issues/1724)) ([efeff11](https://github.com/ViciApp/vici-app/commit/efeff11504bf1303406fe20b79dc8177ddd27fc9))
* **cutover:** legacy shutdown switch and cutover runbook ([#1765](https://github.com/ViciApp/vici-app/issues/1765)) ([9be4a84](https://github.com/ViciApp/vici-app/commit/9be4a848c4bd8b7dc0ca8ed6c6a9246f6008208b))
* **economy:** VXP call size from 10 to 200 in steps of 10 ([#1731](https://github.com/ViciApp/vici-app/issues/1731)) ([30d4af9](https://github.com/ViciApp/vici-app/commit/30d4af99b36af767e188a82f85ab1c7b372b1185))
* **landing:** signed-out landing page on the root route ([#1738](https://github.com/ViciApp/vici-app/issues/1738)) ([9201950](https://github.com/ViciApp/vici-app/commit/92019504a6baecbd04dae92fad37623738a0ab60))
* **landing:** top bar with the claim-your-handle capsule ([#1728](https://github.com/ViciApp/vici-app/issues/1728)) ([af8a80d](https://github.com/ViciApp/vici-app/commit/af8a80de06e6bbfeeaf68132c832d42f408c7eb4))
* **profile:** one handle rule and no lookalike handles ([#1741](https://github.com/ViciApp/vici-app/issues/1741)) ([56c7738](https://github.com/ViciApp/vici-app/commit/56c77385447d508a6705c3b333902d5278aeee70))


### Bug Fixes

* **flow:** drop the invented headcount and top-accuracy row on the card back ([#1764](https://github.com/ViciApp/vici-app/issues/1764)) ([021ee56](https://github.com/ViciApp/vici-app/commit/021ee56f29ab20f36ec1e329c9c14b22df6d751d))
* **frontend:** confirm the daily-cap invite copy with a toast ([#1670](https://github.com/ViciApp/vici-app/issues/1670)) ([02845e6](https://github.com/ViciApp/vici-app/commit/02845e6b9edb04f11e53ef4c065d90201e249b71))
* **frontend:** title the Flow end copy failure as a failure ([#1672](https://github.com/ViciApp/vici-app/issues/1672)) ([74277d7](https://github.com/ViciApp/vici-app/commit/74277d75b7b3d94330ce74e8c8c2a09a0d9ec387))
* **inbox:** re-read persisted inbox state on an account switch ([#1679](https://github.com/ViciApp/vici-app/issues/1679)) ([43b568e](https://github.com/ViciApp/vici-app/commit/43b568e6636322f3471b4fd147d6e8dccabee248))
* **onboarding:** check handle availability for signed-out visitors ([#1726](https://github.com/ViciApp/vici-app/issues/1726)) ([c3b57fa](https://github.com/ViciApp/vici-app/commit/c3b57fabcb44147909b82ea4a007d2be01e7fb1a))


### Performance Improvements

* **satellite:** bound the tournament prize claim reads with key matchers ([#1675](https://github.com/ViciApp/vici-app/issues/1675)) ([2ca09be](https://github.com/ViciApp/vici-app/commit/2ca09be60e34ab70df93e300f72037b74391874e))


### Miscellaneous Chores

* **backend-deps-dev:** bump @types/bun from 1.4.4 to 1.4.5 in /backend ([#1752](https://github.com/ViciApp/vici-app/issues/1752)) ([f8a51d0](https://github.com/ViciApp/vici-app/commit/f8a51d07afd7612998f17bddf17ef744ade6170a))
* **backend-deps:** bump @elysiajs/cors from 1.4.2 to 1.4.3 in /backend ([#1750](https://github.com/ViciApp/vici-app/issues/1750)) ([c37ac6e](https://github.com/ViciApp/vici-app/commit/c37ac6e1326af278aaa7b59d1e115ae8122f7f87))
* **backend-deps:** bump elysia from 1.4.30 to 1.4.32 in /backend ([#1755](https://github.com/ViciApp/vici-app/issues/1755)) ([47e75ae](https://github.com/ViciApp/vici-app/commit/47e75ae534976cc26924f53d33f5aad6439cdd43))
* **backend-deps:** bump file-type from 22.2.0 to 22.3.0 in /backend ([#1743](https://github.com/ViciApp/vici-app/issues/1743)) ([91abb77](https://github.com/ViciApp/vici-app/commit/91abb77b6912b081012a74d0748dba884cc7cfd5))
* **github-actions:** bump actions/create-github-app-token from 3.3.0 to 3.4.0 ([#1744](https://github.com/ViciApp/vici-app/issues/1744)) ([e6767d7](https://github.com/ViciApp/vici-app/commit/e6767d7ed8242ea40ac3173f02a345f4a45b8cb9))
* **github-actions:** bump actions/create-github-app-token from 3.3.0 to 3.4.0 in /.github/actions/apply-changes ([#1746](https://github.com/ViciApp/vici-app/issues/1746)) ([3a8f424](https://github.com/ViciApp/vici-app/commit/3a8f4247eb95480a10acfa5077b82d32b8785831))
* **github-actions:** bump actions/setup-node from 4.3.0 to 7.1.0 in /.github/actions/prepare ([#1748](https://github.com/ViciApp/vici-app/issues/1748)) ([8dad01e](https://github.com/ViciApp/vici-app/commit/8dad01eaa074c65b1f4046d775dd2428dda9aadc))
* **github-actions:** bump EndBug/add-and-commit from 9.1.4 to 11.1.1 in /.github/actions/add-and-commit ([#1745](https://github.com/ViciApp/vici-app/issues/1745)) ([ef45848](https://github.com/ViciApp/vici-app/commit/ef4584875ed0990f5baaebd002b3711bcfd79657))
* **github-actions:** bump peter-evans/create-pull-request from 6.0.5 to 8.1.3 in /.github/actions/create-pr ([#1747](https://github.com/ViciApp/vici-app/issues/1747)) ([1da5277](https://github.com/ViciApp/vici-app/commit/1da5277e50f032b39cfd5a66a877264a72bbf880))
* **npm-deps-dev:** bump @rolldown/pluginutils from 1.0.1 to 1.1.1 ([#1762](https://github.com/ViciApp/vici-app/issues/1762)) ([20d86b3](https://github.com/ViciApp/vici-app/commit/20d86b3b79865fa5e83aa25b58b42f1691a28f94))
* **npm-deps-dev:** bump @sveltejs/kit from 3.1.1 to 3.4.0 ([#1756](https://github.com/ViciApp/vici-app/issues/1756)) ([9e7bde4](https://github.com/ViciApp/vici-app/commit/9e7bde4db78ba7a6b83f7b4bb0f3cba0cb715473))
* **npm-deps-dev:** bump obug from 2.1.4 to 2.2.1 ([#1759](https://github.com/ViciApp/vici-app/issues/1759)) ([a1b4cf3](https://github.com/ViciApp/vici-app/commit/a1b4cf34cda5f1677e5c6e5dea9935b716cbd4f4))
* **npm-deps-dev:** bump prettier-plugin-svelte from 4.1.1 to 4.2.0 ([#1754](https://github.com/ViciApp/vici-app/issues/1754)) ([c2e0733](https://github.com/ViciApp/vici-app/commit/c2e0733dc75ed1bdac5939dcc23f19a7e80c1bc9))
* **npm-deps-dev:** bump tapable from 2.3.3 to 2.3.4 ([#1761](https://github.com/ViciApp/vici-app/issues/1761)) ([b29a6d1](https://github.com/ViciApp/vici-app/commit/b29a6d1bc72f71bc0bd873e1b6410061484db28c))
* **npm-deps-dev:** bump unrs-resolver from 1.12.2 to 1.13.0 ([#1760](https://github.com/ViciApp/vici-app/issues/1760)) ([f97f1a8](https://github.com/ViciApp/vici-app/commit/f97f1a87e5313e748a2c386f7fb83af3310f6d5e))
* **npm-deps:** bump @lucide/svelte from 1.61.0 to 1.77.0 ([#1753](https://github.com/ViciApp/vici-app/issues/1753)) ([b761aaa](https://github.com/ViciApp/vici-app/commit/b761aaa01af06cfdadcaa8745a7c667add29f1fd))


### Code Refactoring

* **leagues:** stop writing the old battles.wager column ([#1677](https://github.com/ViciApp/vici-app/issues/1677)) ([9604b04](https://github.com/ViciApp/vici-app/commit/9604b04a1c34ecb40591e3a2e243892113038f70))

## [1.8.66](https://github.com/ViciApp/vici-app/compare/v1.8.65...v1.8.66) (2026-11-27)


### Features

* **api:** bot-protected public handle availability check ([#1725](https://github.com/ViciApp/vici-app/issues/1725)) ([da13957](https://github.com/ViciApp/vici-app/commit/da13957103decf4992dd8a26969ac6015f914f97))
* **landing:** fullscreen film-card deck on real markets ([#1729](https://github.com/ViciApp/vici-app/issues/1729)) ([964636e](https://github.com/ViciApp/vici-app/commit/964636ea0ffa533ed7932ffc4f12a1455c169602))
* **landing:** Markets view with live prices and interactive chart ([#1730](https://github.com/ViciApp/vici-app/issues/1730)) ([7802d98](https://github.com/ViciApp/vici-app/commit/7802d9829bf66611ab23170bdedfc0e3ca19ff9b))
* **profile:** reserve the handles only VICI may use ([#1739](https://github.com/ViciApp/vici-app/issues/1739)) ([7f83122](https://github.com/ViciApp/vici-app/commit/7f83122c21031a548da823d1eff5c57480975bb5))
* **social:** verified challenge links API ([#1732](https://github.com/ViciApp/vici-app/issues/1732)) ([4333869](https://github.com/ViciApp/vici-app/commit/4333869709e23dcbef4577a4662d6a6c11a811df))


### Bug Fixes

* **a11y:** make the featured market card a link ([#1694](https://github.com/ViciApp/vici-app/issues/1694)) ([31ad223](https://github.com/ViciApp/vici-app/commit/31ad223ec870b26873b0d5e4efd17d73f1fbad47))
* **analytics:** server events carry a key and session id no other writer can produce ([#1693](https://github.com/ViciApp/vici-app/issues/1693)) ([6e2ae8f](https://github.com/ViciApp/vici-app/commit/6e2ae8fcf20121aad7d892f3cebda4927fefa827))
* **backend:** skip an unparseable linked principal in league and prize reads ([#1683](https://github.com/ViciApp/vici-app/issues/1683)) ([fd0c1ea](https://github.com/ViciApp/vici-app/commit/fd0c1ea6638485fa08dc25fb0021a3c9ae8626de))
* **flow:** show only real activity and moves ([#1742](https://github.com/ViciApp/vici-app/issues/1742)) ([e2adddb](https://github.com/ViciApp/vici-app/commit/e2adddbc22e48d55af60d9c0e544495a1b405bac))
* **i18n:** translate the copy-address toast and button label ([#1691](https://github.com/ViciApp/vici-app/issues/1691)) ([4214272](https://github.com/ViciApp/vici-app/commit/421427262fe0826a1b95fdf3279a29c4f6dc4677))
* **leagues:** fold category stats into league stats as an atomic sum of new highs ([#1709](https://github.com/ViciApp/vici-app/issues/1709)) ([f7a06f2](https://github.com/ViciApp/vici-app/commit/f7a06f230bda768adcaa6f85f623b407aeb6e7e1))
* **leagues:** keep a disbanded league's id from passing its history to a new league ([#1718](https://github.com/ViciApp/vici-app/issues/1718)) ([252a6de](https://github.com/ViciApp/vici-app/commit/252a6de46b9a06dfe5b3e4e00702130061d22574))
* **scripts:** require a confirmation before send.tokens.sh sends real ckUSDC ([#1701](https://github.com/ViciApp/vici-app/issues/1701)) ([06a5732](https://github.com/ViciApp/vici-app/commit/06a57321991b05d330c60a668d1c38e87d777eef))
* **scripts:** validate the principal and amount send.tokens.sh puts in the transfer ([#1704](https://github.com/ViciApp/vici-app/issues/1704)) ([7416c38](https://github.com/ViciApp/vici-app/commit/7416c38577aab7717f46b4b3641f036752b0bedf))
* **social:** accept and reject answer only a pending friend request ([#1689](https://github.com/ViciApp/vici-app/issues/1689)) ([6f5aa4e](https://github.com/ViciApp/vici-app/commit/6f5aa4ed6ebcebe67b46595819ff741a3604057b))
* **vxp:** streak backfill sends a failed top-up again ([#1697](https://github.com/ViciApp/vici-app/issues/1697)) ([2c6cb57](https://github.com/ViciApp/vici-app/commit/2c6cb576542aac3a04b42fa8b97aaa9c0013fb26))
* **web2:** parse money and identity response bodies before callers read them ([#1702](https://github.com/ViciApp/vici-app/issues/1702)) ([b55559d](https://github.com/ViciApp/vici-app/commit/b55559d291298172c793576481f770dcd22c358a))
* **web:** send security headers from the vici.app nginx ([#1685](https://github.com/ViciApp/vici-app/issues/1685)) ([03e38a8](https://github.com/ViciApp/vici-app/commit/03e38a801275184cfe296b87c044a1f0118cf157))


### Documentation

* **ai:** frontend recipes match the code ([#1721](https://github.com/ViciApp/vici-app/issues/1721)) ([fdc7f8e](https://github.com/ViciApp/vici-app/commit/fdc7f8e0b275d684ebcc9ed557e819b3d3787182))
* **ai:** frontend reference pages match the code ([#1722](https://github.com/ViciApp/vici-app/issues/1722)) ([626a6db](https://github.com/ViciApp/vici-app/commit/626a6db2ee878671285d4e13cb450ee4439aab8c))
* **ai:** i18n coverage worksheet lists every untranslated file ([#1723](https://github.com/ViciApp/vici-app/issues/1723)) ([38cf947](https://github.com/ViciApp/vici-app/commit/38cf94774b680ed45af1b2bc8a3a8d149e68ed2d))
* **ai:** officina page lists the backend test run ([#1713](https://github.com/ViciApp/vici-app/issues/1713)) ([f2cebbf](https://github.com/ViciApp/vici-app/commit/f2cebbf907a8770f161cd7341a1c6b5f9bbb83d0))
* **ai:** satellite pages match the code ([#1715](https://github.com/ViciApp/vici-app/issues/1715)) ([584fc25](https://github.com/ViciApp/vici-app/commit/584fc25a73be626f56cbfb5c1f74eef83d4a31c6))
* **ai:** satellite workflows match the code ([#1716](https://github.com/ViciApp/vici-app/issues/1716)) ([1d41646](https://github.com/ViciApp/vici-app/commit/1d4164609d903a5d41f0d013fe205e52d2a04780))
* **ai:** spec one handle rule and no lookalike handles ([#1735](https://github.com/ViciApp/vici-app/issues/1735)) ([2d4e18e](https://github.com/ViciApp/vici-app/commit/2d4e18e26a517b48de5ceaeb2b49929c7177e906))
* **ai:** spec the handle waitlist ([#1734](https://github.com/ViciApp/vici-app/issues/1734)) ([017d313](https://github.com/ViciApp/vici-app/commit/017d313d4702e72df1cedf45a9aa29f8dcea2e70))
* **ai:** spec workflow covers the web2 API ([#1712](https://github.com/ViciApp/vici-app/issues/1712)) ([735ed6a](https://github.com/ViciApp/vici-app/commit/735ed6a9672e48f65bfc53ba7932705675ea6f03))
* **ai:** specs for verified challenge links ([#1733](https://github.com/ViciApp/vici-app/issues/1733)) ([62cd1de](https://github.com/ViciApp/vici-app/commit/62cd1de0b6832d2dd680b2b00e8c94812e30c054))
* **ai:** the satellite takes fixes only now that Juno is deprecated ([#1736](https://github.com/ViciApp/vici-app/issues/1736)) ([aaabf25](https://github.com/ViciApp/vici-app/commit/aaabf25f3821dfa602161cdf1d9419e2f94a9752))
* **backend:** the API pages match the code ([#1708](https://github.com/ViciApp/vici-app/issues/1708)) ([37d0454](https://github.com/ViciApp/vici-app/commit/37d045410462b24d3581b12468257f0c6cffb60b))
* **comments:** correct comments that no longer match the code ([#1714](https://github.com/ViciApp/vici-app/issues/1714)) ([feb4b5b](https://github.com/ViciApp/vici-app/commit/feb4b5b7edb237d2c3670b8d33587d2f53e0841b))
* **engine:** only registry controllers flip the engine kill-switch ([#1717](https://github.com/ViciApp/vici-app/issues/1717)) ([c33a2f2](https://github.com/ViciApp/vici-app/commit/c33a2f21fa872bbfd0203aa6937c6b28caa44a46))
* **frontend:** drop version and design-source markers from comments ([#1696](https://github.com/ViciApp/vici-app/issues/1696)) ([cea77f1](https://github.com/ViciApp/vici-app/commit/cea77f18ab8e28308e78e08f477b62a23f72c313))
* **governance:** protect the API paths that decide VXP payouts ([#1711](https://github.com/ViciApp/vici-app/issues/1711)) ([00ff2e6](https://github.com/ViciApp/vici-app/commit/00ff2e62634d9fce41754e3b0ea761b4dba3dedb))
* **satellite:** the worlds podium comment names the controller write ([#1720](https://github.com/ViciApp/vici-app/issues/1720)) ([8d2811f](https://github.com/ViciApp/vici-app/commit/8d2811f215e39657d19eab185549b82a6684fd94))


### Miscellaneous Chores

* **backend:** keep ETL snapshots out of git ([#1690](https://github.com/ViciApp/vici-app/issues/1690)) ([9db82cc](https://github.com/ViciApp/vici-app/commit/9db82ccc236040aff9f3fd2e58d2e376dc6b1b53))


### Code Refactoring

* **api:** bring two routes onto the shared route helpers ([#1706](https://github.com/ViciApp/vici-app/issues/1706)) ([25cdd55](https://github.com/ViciApp/vici-app/commit/25cdd55e54361b5fba5fdcbb326804fd75a88faf))
* **frontend:** drop export from symbols only their own module reads ([#1719](https://github.com/ViciApp/vici-app/issues/1719)) ([31460de](https://github.com/ViciApp/vici-app/commit/31460de745228644a779dec4af3ab8dd5a498719))
* **frontend:** keep one AppPath member for /app ([#1705](https://github.com/ViciApp/vici-app/issues/1705)) ([4686545](https://github.com/ViciApp/vici-app/commit/46865459fba973af5465474b30df6ac98441a8cc))
* **social:** stop maintaining the unread like-count rollup ([#1699](https://github.com/ViciApp/vici-app/issues/1699)) ([c2c23c3](https://github.com/ViciApp/vici-app/commit/c2c23c3a532f4c7e09e81020239230221a37c54f))


### Tests

* **school:** pin the school directory and email matcher to the app ([#1703](https://github.com/ViciApp/vici-app/issues/1703)) ([7863574](https://github.com/ViciApp/vici-app/commit/78635745dd76f6fab79249512aad2623a4767c78))


### Build System

* **docker:** keep local files out of the image build contexts ([#1686](https://github.com/ViciApp/vici-app/issues/1686)) ([39a2e3a](https://github.com/ViciApp/vici-app/commit/39a2e3af8b7a998d4261a24c54d9b60410f36660))


### Continuous Integration

* **dependabot:** scan the composite actions under .github/actions ([#1698](https://github.com/ViciApp/vici-app/issues/1698)) ([28ea570](https://github.com/ViciApp/vici-app/commit/28ea5701aaf34b44fb85617fda21a06e4de9aa82))
* **deploy:** pin the release workflow runners to ubuntu-24.04 ([#1710](https://github.com/ViciApp/vici-app/issues/1710)) ([641b46b](https://github.com/ViciApp/vici-app/commit/641b46bb7c755517de9ace931f453bbb4b9a8e7e))
* **e2e:** pin the Juno emulator image by digest ([#1737](https://github.com/ViciApp/vici-app/issues/1737)) ([257ce35](https://github.com/ViciApp/vici-app/commit/257ce35da61079a48800e6159dca06849da79f12))
* **icdc-core:** refuse a latest release tag that is not vX.Y.Z ([#1707](https://github.com/ViciApp/vici-app/issues/1707)) ([15bf877](https://github.com/ViciApp/vici-app/commit/15bf8778a344c1757c6afad48df84097b63043ed))

## [1.8.65](https://github.com/ViciApp/vici-app/compare/v1.8.64...v1.8.65) (2026-11-22)


### Miscellaneous Chores

* **dfx:** pin dfx 0.29.2 ([#1668](https://github.com/ViciApp/vici-app/issues/1668)) ([7ba8061](https://github.com/ViciApp/vici-app/commit/7ba8061031d837fbeb732805d8d2b52696911b22))

## [1.8.64](https://github.com/ViciApp/vici-app/compare/v1.8.63...v1.8.64) (2026-11-21)


### ⚠ BREAKING CHANGES

* **satellite:** the admin-only `migrateLeagueInviteCodes` update method (`app_migrate_league_invite_codes`) is removed from the satellite interface. Nothing in this repo calls it; an operator script that still does must drop the call, since no league doc is left to migrate.

### Bug Fixes

* **backend:** answer a non-uuid league member id as no member instead of a 500 ([#1614](https://github.com/ViciApp/vici-app/issues/1614)) ([259aff9](https://github.com/ViciApp/vici-app/commit/259aff93e149cd75494a83b373e07dc153e0ccdb))
* **backend:** refuse a non-integer computedAtMs on the profile stats write as a 400 ([#1618](https://github.com/ViciApp/vici-app/issues/1618)) ([f2af956](https://github.com/ViciApp/vici-app/commit/f2af956e160c20d716aaf22c6ba9aac78a224ccd))
* **backend:** run the hourly worker jobs on the first tick after boot ([#1610](https://github.com/ViciApp/vici-app/issues/1610)) ([d183d05](https://github.com/ViciApp/vici-app/commit/d183d055a5fb1226f4cf0f53a24af1a417bdfa3a))
* **backend:** score the current month's standings from settled history ([#1656](https://github.com/ViciApp/vici-app/issues/1656)) ([725db7e](https://github.com/ViciApp/vici-app/commit/725db7e10862c216d437eceac993df004781d7a6))
* **backend:** send a failed VXP award again on its next grant ([#1660](https://github.com/ViciApp/vici-app/issues/1660)) ([8f038a6](https://github.com/ViciApp/vici-app/commit/8f038a6c292ac909fb599d50f0d33b053d67f6fe))
* **backend:** state the code emails' lifetime from the TTL the server enforces ([#1626](https://github.com/ViciApp/vici-app/issues/1626)) ([7985c06](https://github.com/ViciApp/vici-app/commit/7985c06e748ba8b646c5d137910dd2840088ef6f))
* **flow:** make the invite-a-friend share text generic ([#1655](https://github.com/ViciApp/vici-app/issues/1655)) ([a9f275a](https://github.com/ViciApp/vici-app/commit/a9f275a42f4dc36e05bd66064430689de5b9b452))
* **frontend:** carry the referral code on web2 league invite links ([#1638](https://github.com/ViciApp/vici-app/issues/1638)) ([749c109](https://github.com/ViciApp/vici-app/commit/749c1092ab917b351c21725fa794143e9de7c035))
* **frontend:** group thousands to match the decimal separator ([#1604](https://github.com/ViciApp/vici-app/issues/1604)) ([2c58681](https://github.com/ViciApp/vici-app/commit/2c586818fdc8371e7533ca4627c89e6ffc2d35a7))
* **frontend:** keep a cancelled profile invite share from copying the link ([#1617](https://github.com/ViciApp/vici-app/issues/1617)) ([a081fd5](https://github.com/ViciApp/vici-app/commit/a081fd56d23575a0ab76bfd212bd3ea912b39c2a))
* **frontend:** keep the flow end headline reactive to its props ([#1625](https://github.com/ViciApp/vici-app/issues/1625)) ([82361c8](https://github.com/ViciApp/vici-app/commit/82361c82033be5d21f9c0a9f866cbed5443a270a))
* **frontend:** localize the settings theme label ([#1611](https://github.com/ViciApp/vici-app/issues/1611)) ([f2a6a1b](https://github.com/ViciApp/vici-app/commit/f2a6a1b9c932cc163e628b836efef8a10748a1b1))
* **frontend:** make the flow share popover a named, dismissable dialog ([#1616](https://github.com/ViciApp/vici-app/issues/1616)) ([9dbc576](https://github.com/ViciApp/vici-app/commit/9dbc5768db6e4240ecdcbcc76d2fce99b180df9c))
* **frontend:** read the settings joined date through the profile service in both backends ([#1607](https://github.com/ViciApp/vici-app/issues/1607)) ([f450858](https://github.com/ViciApp/vici-app/commit/f450858bfc22df0dccc2e04afc33f62956d7e50c))
* **frontend:** round displayed VXP balances down ([#1615](https://github.com/ViciApp/vici-app/issues/1615)) ([78edf08](https://github.com/ViciApp/vici-app/commit/78edf0809e7a674cd2e7c26e335117816d007cbb))
* **frontend:** share the referral invite link from the flow invite buttons ([#1619](https://github.com/ViciApp/vici-app/issues/1619)) ([21f72f9](https://github.com/ViciApp/vici-app/commit/21f72f9a7f2f3dcf01f6f8d4fb9f95ae802208e5))
* **frontend:** show inbox settlement amounts as whole VXP ([#1613](https://github.com/ViciApp/vici-app/issues/1613)) ([4169906](https://github.com/ViciApp/vici-app/commit/41699068cb41d9896d8016bf75c59a4f7cfa56d4))
* **frontend:** show the transaction history as unavailable without the VXP ledger ([#1606](https://github.com/ViciApp/vici-app/issues/1606)) ([63d6365](https://github.com/ViciApp/vici-app/commit/63d636524833bcba1e983ec40ce4ec6b3a519c7f))
* **leagues:** make the league invite share text generic ([#1658](https://github.com/ViciApp/vici-app/issues/1658)) ([17f34d6](https://github.com/ViciApp/vici-app/commit/17f34d6d64a0766c9d8560b7989fb8bad59115cb))
* **market:** make the market share text generic ([#1659](https://github.com/ViciApp/vici-app/issues/1659)) ([1edba09](https://github.com/ViciApp/vici-app/commit/1edba09f8116190cede73889065d022c957afe32))
* **market:** resolve share-link aliases through the market service catalog read ([#1628](https://github.com/ViciApp/vici-app/issues/1628)) ([d27f611](https://github.com/ViciApp/vici-app/commit/d27f6113fd32d3c6475bd3fb8dbf5cc66dae7578))
* **satellite:** disband a league a bounded batch of docs per call ([#1661](https://github.com/ViciApp/vici-app/issues/1661)) ([7f12e10](https://github.com/ViciApp/vici-app/commit/7f12e103148254663a387706a840f98b816f34c3))
* **satellite:** freeze a Worlds month a bounded batch of docs per claim ([#1662](https://github.com/ViciApp/vici-app/issues/1662)) ([f94e75f](https://github.com/ViciApp/vici-app/commit/f94e75ffb7565e8497d74dc73cd5aaad3b12a1cd))
* **satellite:** prune resolved results a bounded batch per call ([#1641](https://github.com/ViciApp/vici-app/issues/1641)) ([9fbd667](https://github.com/ViciApp/vici-app/commit/9fbd6677fdcbe5dd6283d22eb2e9ab2e897e5c01))
* **satellite:** recompute reaction counts a bounded batch per call ([#1644](https://github.com/ViciApp/vici-app/issues/1644)) ([8ac8bb4](https://github.com/ViciApp/vici-app/commit/8ac8bb405a4c4468fa8066a2c5eb8a27f66b9373))
* **satellite:** record VXP payout analytics when the award is paid ([#1627](https://github.com/ViciApp/vici-app/issues/1627)) ([b10331a](https://github.com/ViciApp/vici-app/commit/b10331a533b50b5164345b6edf17013f1302f6c3))
* **satellite:** resolve a tournament round a bounded batch of matches per call ([#1663](https://github.com/ViciApp/vici-app/issues/1663)) ([067e9cd](https://github.com/ViciApp/vici-app/commit/067e9cd3aa8cf2f5063f16da3516f3cd864b017d))
* **satellite:** retire the legacy league invite code path ([#1652](https://github.com/ViciApp/vici-app/issues/1652)) ([7f77343](https://github.com/ViciApp/vici-app/commit/7f77343785d83e0bfe4d62d1f7fd6f95b2763376))
* **satellite:** retry failed achievement and Flow milestone awards when the profile opens ([#1664](https://github.com/ViciApp/vici-app/issues/1664)) ([60bec2b](https://github.com/ViciApp/vici-app/commit/60bec2b9fd76c90e7a861f314618a1f6809782b9))
* **satellite:** send a failed VXP award again on its next claim ([#1657](https://github.com/ViciApp/vici-app/issues/1657)) ([9c86777](https://github.com/ViciApp/vici-app/commit/9c86777575e3f2363b7d07fd28028f6242faa67d))
* **satellite:** sweep one expired account per call ([#1636](https://github.com/ViciApp/vici-app/issues/1636)) ([a21879d](https://github.com/ViciApp/vici-app/commit/a21879d35aaa3bac82f4a1fa0de33669d5392db0))
* **satellite:** write the tournament bracket a few docs per draw call ([#1653](https://github.com/ViciApp/vici-app/issues/1653)) ([37625f6](https://github.com/ViciApp/vici-app/commit/37625f65893b058261210c5de3b4b6502b7c6b66))
* **scripts:** clearing init reads ledger ids from their owners ([#1645](https://github.com/ViciApp/vici-app/issues/1645)) ([0fa4ac3](https://github.com/ViciApp/vici-app/commit/0fa4ac346b46fa13cfd614245383d70518993248))
* **scripts:** local-only canister scripts refuse staging and ic ([#1605](https://github.com/ViciApp/vici-app/issues/1605)) ([ed8ef3e](https://github.com/ViciApp/vici-app/commit/ed8ef3e77ff3a07311fa7d35dbfa80618d7926cd))
* **wallet:** drop wallet history pages from before a reload ([#1629](https://github.com/ViciApp/vici-app/issues/1629)) ([8dbbe56](https://github.com/ViciApp/vici-app/commit/8dbbe5627fd75e02a4c3115afa91c5afa70dab6f))
* **wallet:** keep the last known balances when a ledger read fails ([#1609](https://github.com/ViciApp/vici-app/issues/1609)) ([bd3cb09](https://github.com/ViciApp/vici-app/commit/bd3cb09e6b8213f01d81f16bbb0b518544dbb111))


### Documentation

* **ai:** make governance the source of the protected paths ([#1630](https://github.com/ViciApp/vici-app/issues/1630)) ([2c3234b](https://github.com/ViciApp/vici-app/commit/2c3234b4831f0bfa553ae934e76d197de25ebabf))
* **engine:** the app satellite is production, not staging ([#1635](https://github.com/ViciApp/vici-app/issues/1635)) ([04a44c8](https://github.com/ViciApp/vici-app/commit/04a44c84550c6d29ad0e4d8ec5a42a2cccf45541))
* **frontend:** record the web2 unfriend registry group admin gap ([#1643](https://github.com/ViciApp/vici-app/issues/1643)) ([205c214](https://github.com/ViciApp/vici-app/commit/205c214739742d6317fb48cc30db7d8b9ef1e2bf))
* **i18n:** bring the coverage worksheet up to date with the lint rule ([#1639](https://github.com/ViciApp/vici-app/issues/1639)) ([44dbb6d](https://github.com/ViciApp/vici-app/commit/44dbb6d28df87960c603e1a12fc6b3246b0f06b7))
* **readme:** mark three superseded docs as historical ([#1633](https://github.com/ViciApp/vici-app/issues/1633)) ([990142b](https://github.com/ViciApp/vici-app/commit/990142b9750eb27030456c61d851f1b0710157e7))
* **repo:** remove the stale root planning docs ([#1654](https://github.com/ViciApp/vici-app/issues/1654)) ([4a72dbc](https://github.com/ViciApp/vici-app/commit/4a72dbc78fc55e8fe395aaa95a525bcde848d4e8))
* **satellite:** make three stale comments match the code ([#1651](https://github.com/ViciApp/vici-app/issues/1651)) ([0a0a11c](https://github.com/ViciApp/vici-app/commit/0a0a11c411e27994666a5b3a2f2ea957def7dc04))
* **satellite:** say the founder settle pass sends a failed award again ([#1667](https://github.com/ViciApp/vici-app/issues/1667)) ([1547a69](https://github.com/ViciApp/vici-app/commit/1547a69a6f4759734bac55ef536143b7f14ccecc))


### Code Refactoring

* **backend:** remove the unused followers, friendship and unfollow routes ([#1646](https://github.com/ViciApp/vici-app/issues/1646)) ([bc332c0](https://github.com/ViciApp/vici-app/commit/bc332c08fb01f7bc485583713f69eee9ae277622))
* **backend:** remove the unused leaderboard rival route ([#1642](https://github.com/ViciApp/vici-app/issues/1642)) ([2575299](https://github.com/ViciApp/vici-app/commit/25752998fa085204cb27100f255861b1cb24f863))
* **backend:** remove the unused VXP award history route ([#1648](https://github.com/ViciApp/vici-app/issues/1648)) ([3fe5856](https://github.com/ViciApp/vici-app/commit/3fe585605240ea4545611e4029dba1c92edb0fd8))
* **backend:** remove the unused Worlds roster and month ranking routes ([#1647](https://github.com/ViciApp/vici-app/issues/1647)) ([1e38942](https://github.com/ViciApp/vici-app/commit/1e3894297244dde359f8506926e6272266ca7411))
* **frontend:** drop the unreachable signed-out branch of Protected ([#1632](https://github.com/ViciApp/vici-app/issues/1632)) ([fb10a10](https://github.com/ViciApp/vici-app/commit/fb10a104ea3dd8fa93b4d33bc7a4172fb30c0426))
* **frontend:** read economy amounts in copy from their constants ([#1637](https://github.com/ViciApp/vici-app/issues/1637)) ([3ab7444](https://github.com/ViciApp/vici-app/commit/3ab74446db66e02383d1e8d1b6b6e64ec5258ecd))
* **frontend:** render portfolio category chips through categoryLabel ([#1634](https://github.com/ViciApp/vici-app/issues/1634)) ([6517c6c](https://github.com/ViciApp/vici-app/commit/6517c6cd5d665522dafc386ce4d20ddbac0017b1))
* **i18n:** remove three catalog keys nothing reads ([#1640](https://github.com/ViciApp/vici-app/issues/1640)) ([9887dd6](https://github.com/ViciApp/vici-app/commit/9887dd6376a308c9b89f32fdae36bfec08308bd3))
* **market:** resolve admin markets through settleMarket ([#1631](https://github.com/ViciApp/vici-app/issues/1631)) ([00f9ce2](https://github.com/ViciApp/vici-app/commit/00f9ce220aa06dea12ee27bbe493cd4389f0df0b))


### Tests

* **satellite:** cover the achievement award ([#1622](https://github.com/ViciApp/vici-app/issues/1622)) ([9ffdfeb](https://github.com/ViciApp/vici-app/commit/9ffdfeb1e66dde066161bdab0ff363fcb24b0df3))
* **satellite:** cover the comeback restore award ([#1623](https://github.com/ViciApp/vici-app/issues/1623)) ([799b7ea](https://github.com/ViciApp/vici-app/commit/799b7ea40378205522a6a7992b1799b8d48868b3))
* **satellite:** cover the Flow milestone and overtime awards ([#1621](https://github.com/ViciApp/vici-app/issues/1621)) ([744c49d](https://github.com/ViciApp/vici-app/commit/744c49df224d1b61d572fe3b5c0096674d90d096))
* **satellite:** cover the league founder award ([#1620](https://github.com/ViciApp/vici-app/issues/1620)) ([1532b95](https://github.com/ViciApp/vici-app/commit/1532b9594f8a8969be96b4d865cad8fbad5aaeb9))


### Build System

* **check:** type-check the TypeScript outside src ([#1624](https://github.com/ViciApp/vici-app/issues/1624)) ([ab4e53a](https://github.com/ViciApp/vici-app/commit/ab4e53a5ea75ee45fe650f991629295541d07086))


### Continuous Integration

* **actions:** always unset the token remote after add-and-commit ([#1649](https://github.com/ViciApp/vici-app/issues/1649)) ([51810ea](https://github.com/ViciApp/vici-app/commit/51810ea4951bd5f7feb678b97b7c226029bd759c))
* **deploy:** decide the satellite upgrade from the last successful deploy ([#1608](https://github.com/ViciApp/vici-app/issues/1608)) ([37ec6b6](https://github.com/ViciApp/vici-app/commit/37ec6b6a1e0a3d151ab28a4ece3f8bc4c85d9c75))
* **deploy:** describe what the juno-action hosting pin really runs ([#1612](https://github.com/ViciApp/vici-app/issues/1612)) ([a96415c](https://github.com/ViciApp/vici-app/commit/a96415cb6219c1faf5e19128aefc785ce17485f2))

## [1.8.63](https://github.com/ViciApp/vici-app/compare/v1.8.62...v1.8.63) (2026-11-19)


### Documentation

* **learning:** copy-value changes must also cover the partial `soon` catalogs ([#1498](https://github.com/ViciApp/vici-app/issues/1498)) ([ec5a32c](https://github.com/ViciApp/vici-app/commit/ec5a32c7e2260bd36f5c7d34cf72f632541aab57))

## [1.8.62](https://github.com/ViciApp/vici-app/compare/v1.8.61...v1.8.62) (2026-11-19)


### Bug Fixes

* **frontend:** keep unresolved owners off the global standings ([#1599](https://github.com/ViciApp/vici-app/issues/1599)) ([1110cb1](https://github.com/ViciApp/vici-app/commit/1110cb151374d3cb7449b7f13994c46ace56e901))
* **market:** hide the market social signals the web2 API cannot serve ([#1597](https://github.com/ViciApp/vici-app/issues/1597)) ([90fa57b](https://github.com/ViciApp/vici-app/commit/90fa57bdc1e34f97a71f3c6ec46129ddbeea4ed8))


### Documentation

* **frontend:** correct frontend docs that contradict the code ([#1598](https://github.com/ViciApp/vici-app/issues/1598)) ([1aa45e5](https://github.com/ViciApp/vici-app/commit/1aa45e59d0cbd556b9b8fcdfd2218f756ea8fad3))
* **readme:** make the root docs match the code ([#1596](https://github.com/ViciApp/vici-app/issues/1596)) ([9cc83f9](https://github.com/ViciApp/vici-app/commit/9cc83f9cedb04e5137cc10128f7ce326afa7d21c))
* **scripts:** give send.tokens.sh the network flags utils.sh parses ([#1588](https://github.com/ViciApp/vici-app/issues/1588)) ([d8993ad](https://github.com/ViciApp/vici-app/commit/d8993ade841705373540e3574de90fca8dd6a784))


### Code Refactoring

* **market:** name the release gate after what it filters ([#1593](https://github.com/ViciApp/vici-app/issues/1593)) ([8985dfd](https://github.com/ViciApp/vici-app/commit/8985dfdf0832634f190725fc68c28443639deefd))

## [1.8.61](https://github.com/ViciApp/vici-app/compare/v1.8.60...v1.8.61) (2026-11-18)


### Bug Fixes

* **ci:** judge the E2E result before the paths filter in e2e-tests-pass ([#1577](https://github.com/ViciApp/vici-app/issues/1577)) ([ece2adb](https://github.com/ViciApp/vici-app/commit/ece2adbc7d489fb8d827f28be289bb891c3801ee))
* **ci:** never cancel an in-flight workflow run on main ([#1578](https://github.com/ViciApp/vici-app/issues/1578)) ([49e28a5](https://github.com/ViciApp/vici-app/commit/49e28a546257c5776b63a65b264f376d65a068ab))
* **ci:** walk the satellite import graph from package.json imports ([#1581](https://github.com/ViciApp/vici-app/issues/1581)) ([c58c1b9](https://github.com/ViciApp/vici-app/commit/c58c1b9edb032789c5cf3628e4c55cf1ce6fd07a))
* **frontend:** build invite and share links on the app's own origin ([#1585](https://github.com/ViciApp/vici-app/issues/1585)) ([a1f130d](https://github.com/ViciApp/vici-app/commit/a1f130d055ddefd2e2f89018b9d5bfc75372828a))
* **frontend:** keep polling loaders alive after a failed load ([#1580](https://github.com/ViciApp/vici-app/issues/1580)) ([8cf422f](https://github.com/ViciApp/vici-app/commit/8cf422f7a2b4c9bc1755108ca3cb7b75cef7466c))
* **frontend:** read the battle viewer from the mode-aware user store ([#1576](https://github.com/ViciApp/vici-app/issues/1576)) ([693aa51](https://github.com/ViciApp/vici-app/commit/693aa51f88a2b7da8b86fcb8601bd0802149ff43))
* **frontend:** read the received-likes author from the mode-aware session ([#1579](https://github.com/ViciApp/vici-app/issues/1579)) ([b68d2e9](https://github.com/ViciApp/vici-app/commit/b68d2e9c56404cdc3d7d755298a82f90568dd5d0))
* **frontend:** translate the hard-coded aria labels ([#1589](https://github.com/ViciApp/vici-app/issues/1589)) ([7e45dcc](https://github.com/ViciApp/vici-app/commit/7e45dcc46cb7f86f87b2961ba9b41e2f4211e2ac))
* **market:** re-enable share controls after a failed card share ([#1584](https://github.com/ViciApp/vici-app/issues/1584)) ([b4a9054](https://github.com/ViciApp/vici-app/commit/b4a90543b75a894551cb9187773416d5f5eb0eef))
* **market:** show the error state when the market detail load fails ([#1582](https://github.com/ViciApp/vici-app/issues/1582)) ([6ab9d2b](https://github.com/ViciApp/vici-app/commit/6ab9d2b9a385fedf0186b6c11d31dc780b3b546a))


### Documentation

* **ai:** correct the CI governance docs that contradict the config ([#1592](https://github.com/ViciApp/vici-app/issues/1592)) ([73dde83](https://github.com/ViciApp/vici-app/commit/73dde83b177816871214d04385590c53b4ecd14b))
* **frontend:** drop the migration history from the OpenID claims comment ([#1594](https://github.com/ViciApp/vici-app/issues/1594)) ([74d9741](https://github.com/ViciApp/vici-app/commit/74d97414a19a50e1a69395f1a513e0fc9123d8a0))
* **runbooks:** give only steps that run as written ([#1595](https://github.com/ViciApp/vici-app/issues/1595)) ([f276eed](https://github.com/ViciApp/vici-app/commit/f276eed49967655fb5cc1294d1d288ff0eae97b0))


### Miscellaneous Chores

* **backend:** treat league-image uploads as untracked local data ([#1587](https://github.com/ViciApp/vici-app/issues/1587)) ([a8c2577](https://github.com/ViciApp/vici-app/commit/a8c257774f05eda7639fad4c63344e5453d9b07a))


### Code Refactoring

* **backend:** remove wrappers nothing calls ([#1590](https://github.com/ViciApp/vici-app/issues/1590)) ([6b89d9e](https://github.com/ViciApp/vici-app/commit/6b89d9ee3215c3dc3e4280d48316555f6a679ef1))
* **scripts:** read every hand-copied value from its owner ([#1586](https://github.com/ViciApp/vici-app/issues/1586)) ([5d3be36](https://github.com/ViciApp/vici-app/commit/5d3be36013cd673fd1aa0cbff26842f505f934cd))
* **wallet:** share one ledger-history pager ([#1591](https://github.com/ViciApp/vici-app/issues/1591)) ([d8ef1b4](https://github.com/ViciApp/vici-app/commit/d8ef1b47f372f585673a7f8f16770f491afef278))


### Tests

* **e2e:** pin the desktop nav handle before signed-in snapshots ([#1575](https://github.com/ViciApp/vici-app/issues/1575)) ([fc86c8c](https://github.com/ViciApp/vici-app/commit/fc86c8c838b567961c17c221cb2edb10db4ab025))


### Build System

* **web2:** build the SPA image on the Node pinned in .node-version ([#1583](https://github.com/ViciApp/vici-app/issues/1583)) ([db3a199](https://github.com/ViciApp/vici-app/commit/db3a199eec57b0db042f9e0047ab5c4110b2466f))

## [1.8.60](https://github.com/ViciApp/vici-app/compare/v1.8.59...v1.8.60) (2026-11-17)


### Bug Fixes

* **backend:** answer a non-uuid id at the route instead of a 500 ([#1563](https://github.com/ViciApp/vici-app/issues/1563)) ([59acbcc](https://github.com/ViciApp/vici-app/commit/59acbccd146d37e7c35f02cf833d5f7f9d477359))
* **backend:** limit invite-code lookups and joins per account ([#1564](https://github.com/ViciApp/vici-app/issues/1564)) ([ccbea49](https://github.com/ViciApp/vici-app/commit/ccbea49e7ef619eb812388d25a1a4e74deff149f))
* **custody:** keep disabled chains out of the confirmation batch ([#1565](https://github.com/ViciApp/vici-app/issues/1565)) ([2dca223](https://github.com/ViciApp/vici-app/commit/2dca223d68059db8a313c04ae4ef6137c9c7f1eb))
* **frontend:** compute the profile's top-percent line from one ranking ([#1554](https://github.com/ViciApp/vici-app/issues/1554)) ([7b5749c](https://github.com/ViciApp/vici-app/commit/7b5749c6191cb57bd5fc1f23388210ac7b519863))
* **frontend:** drop leaderboard opt-outs from the market's top predictors ([#1553](https://github.com/ViciApp/vici-app/issues/1553)) ([ad53c29](https://github.com/ViciApp/vici-app/commit/ad53c296ff084d6e8aaa95c5d34bf7d1865bb53b))
* **frontend:** localize the sign-in, sign-up and invite page titles ([#1559](https://github.com/ViciApp/vici-app/issues/1559)) ([bb49676](https://github.com/ViciApp/vici-app/commit/bb49676866887fc29fdf92e973224f92f68be9f4))
* **frontend:** remove the public call history toggle that did nothing ([#1556](https://github.com/ViciApp/vici-app/issues/1556)) ([f691934](https://github.com/ViciApp/vici-app/commit/f691934f24ad8509fc06b4bdc38fad4faefcafc8))
* **frontend:** show a retry when a leaderboard window fails to load ([#1555](https://github.com/ViciApp/vici-app/issues/1555)) ([6203592](https://github.com/ViciApp/vici-app/commit/62035928297da07330a831920cc51b837ccfd8cd))


### Documentation

* **ai:** match the agent docs to the code and pin the collections list ([#1569](https://github.com/ViciApp/vici-app/issues/1569)) ([143a925](https://github.com/ViciApp/vici-app/commit/143a925f4ea73385726c7ff4c1e8bc1ae6fe5793))


### Miscellaneous Chores

* **npm-deps-dev:** move minimatch and brace-expansion to patched versions ([#1570](https://github.com/ViciApp/vici-app/issues/1570)) ([fdf68f2](https://github.com/ViciApp/vici-app/commit/fdf68f2d3f26b0fa65bd052160a17265643b55af))


### Code Refactoring

* **frontend,satellite:** write the default preferences once ([#1557](https://github.com/ViciApp/vici-app/issues/1557)) ([0044f74](https://github.com/ViciApp/vici-app/commit/0044f7436028a783573d6b18ad670baa9d1dab63))
* **frontend:** make comments say why and drop the unused toRelationId ([#1560](https://github.com/ViciApp/vici-app/issues/1560)) ([c9e762a](https://github.com/ViciApp/vici-app/commit/c9e762a4c435d1cbbcd6b0e40087aab2d80d4668))
* **frontend:** read the call side, onboarding picks and league accent from one place ([#1558](https://github.com/ViciApp/vici-app/issues/1558)) ([dab553d](https://github.com/ViciApp/vici-app/commit/dab553d5c16055e7e76e1775bf367d3d256b45c6))
* **scripts:** read the engine id, odds and engine admins from the app ([#1561](https://github.com/ViciApp/vici-app/issues/1561)) ([dc36604](https://github.com/ViciApp/vici-app/commit/dc366047edf0811ede6e83ceb8ba4fa71e5c7e18))


### Tests

* **backend:** skip the DB suites cleanly when Postgres is down ([#1567](https://github.com/ViciApp/vici-app/issues/1567)) ([fa72dc2](https://github.com/ViciApp/vici-app/commit/fa72dc20dc1f972e7ae2d77c705917ee190557b2))


### Build System

* **backend:** pin one Bun version for CI and the Fly image ([#1568](https://github.com/ViciApp/vici-app/issues/1568)) ([20cda5f](https://github.com/ViciApp/vici-app/commit/20cda5f096e91ea37462daabcc574d71324ea7fb))


### Continuous Integration

* **release:** narrow the credentials of the release workflows ([#1566](https://github.com/ViciApp/vici-app/issues/1566)) ([c8fec99](https://github.com/ViciApp/vici-app/commit/c8fec992037c077e6174c36cbf96dd63155497b1))
* **satellite:** pin the juno CLI version in one file ([#1562](https://github.com/ViciApp/vici-app/issues/1562)) ([2defe64](https://github.com/ViciApp/vici-app/commit/2defe64fcd46d1eb1ce7b3df3177fb2fca0b4e6c))
* **workflows:** keep pull request branch checkouts from writing main's cache ([#1571](https://github.com/ViciApp/vici-app/issues/1571)) ([24e364d](https://github.com/ViciApp/vici-app/commit/24e364d2aa3bfb739d41e9636c48a959c6068f69))

## [1.8.59](https://github.com/ViciApp/vici-app/compare/v1.8.58...v1.8.59) (2026-11-16)


### Bug Fixes

* **backend:** answer invalid battle proposals with a 4xx, not a 500 ([#1540](https://github.com/ViciApp/vici-app/issues/1540)) ([60a5557](https://github.com/ViciApp/vici-app/commit/60a5557a93e4a92def0d71865198e47e9e0b73f3))
* **backend:** bound the work and input of unthrottled API routes ([#1544](https://github.com/ViciApp/vici-app/issues/1544)) ([0a680d8](https://github.com/ViciApp/vici-app/commit/0a680d810a82fd8d6621d7a0a8d7664045d5ee53))
* **frontend:** say call size, not stake, in the order-too-small error ([#1543](https://github.com/ViciApp/vici-app/issues/1543)) ([a64aa92](https://github.com/ViciApp/vici-app/commit/a64aa927b6755b0bc7fef3afaba0f88095b34641))


### Documentation

* **ai:** match comments and agent docs to the code, fourth pass ([#1550](https://github.com/ViciApp/vici-app/issues/1550)) ([7975f49](https://github.com/ViciApp/vici-app/commit/7975f499364d74b951d956f55e25be453663e34a))


### Code Refactoring

* **backend,frontend:** write the VXP award types once per stack ([#1546](https://github.com/ViciApp/vici-app/issues/1546)) ([6451eb0](https://github.com/ViciApp/vici-app/commit/6451eb030bc686013cff85b48e6987c49d30f1bf))
* **backend,scripts:** remove dead code and orphan lint scripts ([#1541](https://github.com/ViciApp/vici-app/issues/1541)) ([268b69d](https://github.com/ViciApp/vici-app/commit/268b69d582c7f823be9a2e33dbb55128d7441ff2))
* **frontend,satellite,backend:** write the affiliation kinds once per stack ([#1549](https://github.com/ViciApp/vici-app/issues/1549)) ([6e6ed17](https://github.com/ViciApp/vici-app/commit/6e6ed17ff2dd41391f27615e2877c1359838ca12))
* **frontend:** build the tournament round window from the shared time units ([#1542](https://github.com/ViciApp/vici-app/issues/1542)) ([50ccf68](https://github.com/ViciApp/vici-app/commit/50ccf68d732c5414cdf8189e48929e5a5becf770))
* **frontend:** delete the service wrappers and primitives nothing calls ([#1545](https://github.com/ViciApp/vici-app/issues/1545)) ([ad70a74](https://github.com/ViciApp/vici-app/commit/ad70a746bda03f07f54edbb2ea80cc3f74786621))
* **i18n:** remove the 258 catalog keys nothing reads ([#1548](https://github.com/ViciApp/vici-app/issues/1548)) ([0b3e8d8](https://github.com/ViciApp/vici-app/commit/0b3e8d8d387beb114523572f43285987ce11eb3b))


### Tests

* **backend:** pin the mirrored validation bounds, windows and ids in the drift suite ([#1551](https://github.com/ViciApp/vici-app/issues/1551)) ([54e2c24](https://github.com/ViciApp/vici-app/commit/54e2c24b46075c6181cd0db1a958bc276a44f3f2))


### Continuous Integration

* **web2:** run the web2 deploy only from a release tag ([#1547](https://github.com/ViciApp/vici-app/issues/1547)) ([8586afc](https://github.com/ViciApp/vici-app/commit/8586afce02ff1b211696ec9ebd329164159b55bf))

## [1.8.58](https://github.com/ViciApp/vici-app/compare/v1.8.57...v1.8.58) (2026-11-15)


### ⚠ BREAKING CHANGES

* **repo:** the battle records returned by `app_list_league_battles`, `app_list_my_battles` and `app_resolve_battle` carry the optional VXP amount as `amount` instead of `wager`. Callers read `amount`; stored Juno docs need no migration, since they are read through `readBattleDoc`, and Postgres keeps `wager` until the follow-up release drops it.

### Documentation

* **ai:** match the agent docs to the code, third pass ([#1531](https://github.com/ViciApp/vici-app/issues/1531)) ([356c787](https://github.com/ViciApp/vici-app/commit/356c78796fc354669b9c09fd85e931d6c214bf7b))


### Miscellaneous Chores

* **e2e:** Update Playwright E2E Snapshots ([#1518](https://github.com/ViciApp/vici-app/issues/1518)) ([e1099c8](https://github.com/ViciApp/vici-app/commit/e1099c8d70ec6035ecf3bde824558b85d356d80e))


### Code Refactoring

* **backend:** name the rate-limit numbers once ([#1534](https://github.com/ViciApp/vici-app/issues/1534)) ([014e652](https://github.com/ViciApp/vici-app/commit/014e65220f5db4f34f8f286b39cc412a500ca23a))
* **frontend:** delete the components and loaders nothing renders ([#1530](https://github.com/ViciApp/vici-app/issues/1530)) ([3c63c66](https://github.com/ViciApp/vici-app/commit/3c63c66b4d5a536bab122c4e9e246ac69de7c0e9))
* **frontend:** name stakes and odds after predictions ([#1537](https://github.com/ViciApp/vici-app/issues/1537)) ([702e005](https://github.com/ViciApp/vici-app/commit/702e0055fd9d752342a197945f25083d671a34ac))
* **frontend:** rename wallet.service.ts to wallet.services.ts ([#1535](https://github.com/ViciApp/vici-app/issues/1535)) ([da9ceac](https://github.com/ViciApp/vici-app/commit/da9ceac1f7c029b4736437252ec5858da95b28bf))
* **repo:** comments say why, not what changed ([#1536](https://github.com/ViciApp/vici-app/issues/1536)) ([4b019f5](https://github.com/ViciApp/vici-app/commit/4b019f52304f77336bb18e22ee0d282c1d6bbff7))
* **repo:** rename the battle wager to the battle amount ([#1538](https://github.com/ViciApp/vici-app/issues/1538)) ([713178c](https://github.com/ViciApp/vici-app/commit/713178c72b36914f32e202e9092b5f278233047a))

## [1.8.57](https://github.com/ViciApp/vici-app/compare/v1.8.56...v1.8.57) (2026-11-14)


### Bug Fixes

* **i18n:** replace the betting words left in the copy ([#1527](https://github.com/ViciApp/vici-app/issues/1527)) ([3142cb2](https://github.com/ViciApp/vici-app/commit/3142cb2d65b8d9e39be58e204edc93234221884e))
* **satellite:** validate month anchors with MONTH_ANCHOR_RE ([#1517](https://github.com/ViciApp/vici-app/issues/1517)) ([7de31e0](https://github.com/ViciApp/vici-app/commit/7de31e089cdfced42e8f5b208600d8d37558c87b))


### Documentation

* **ai:** match the agent docs to the code again ([#1519](https://github.com/ViciApp/vici-app/issues/1519)) ([8a7e7e3](https://github.com/ViciApp/vici-app/commit/8a7e7e358c5805803d3eb73e455964dc2b0ab8e3))


### Code Refactoring

* **backend:** one MINUTE_IN_MS ([#1521](https://github.com/ViciApp/vici-app/issues/1521)) ([1efa180](https://github.com/ViciApp/vici-app/commit/1efa180c38414cdb9e9dbbb55ea94fce0951131f))
* **frontend:** call Flow calls calls, not bets ([#1524](https://github.com/ViciApp/vici-app/issues/1524)) ([44967f7](https://github.com/ViciApp/vici-app/commit/44967f7e8afea2c2f541a2a652282efbf94aeb70))
* **frontend:** drop the wire projectors that copy fields one to one ([#1514](https://github.com/ViciApp/vici-app/issues/1514)) ([5eebcee](https://github.com/ViciApp/vici-app/commit/5eebcee83ce8d443dd2d084175163f612146ecc0))
* **frontend:** one owner for the email and day-key patterns ([#1523](https://github.com/ViciApp/vici-app/issues/1523)) ([1a3899f](https://github.com/ViciApp/vici-app/commit/1a3899f752c10362710a4b5ff1ee7df84728546e))
* **frontend:** one slugify ([#1522](https://github.com/ViciApp/vici-app/issues/1522)) ([47ca232](https://github.com/ViciApp/vici-app/commit/47ca2322fe49f07b3c77c0f70e21c5653e7fe0b5))
* **frontend:** render the empty-value glyph from EMPTY_VALUE ([#1516](https://github.com/ViciApp/vici-app/issues/1516)) ([4c9f9ab](https://github.com/ViciApp/vici-app/commit/4c9f9abade97e31940141d0bb04fa309bcace729))
* **frontend:** the last inline durations use the shared time constants ([#1520](https://github.com/ViciApp/vici-app/issues/1520)) ([0841e09](https://github.com/ViciApp/vici-app/commit/0841e0976e5738cb7eacd14713895b57920f7afa))
* **frontend:** use the shared nanosecond constants in src/lib ([#1515](https://github.com/ViciApp/vici-app/issues/1515)) ([8114eb8](https://github.com/ViciApp/vici-app/commit/8114eb80dff6d1d0b3c4d392df6113175d22f5d3))
* **repo:** drop three unused types and the stale #lib import map ([#1525](https://github.com/ViciApp/vici-app/issues/1525)) ([7aec2cd](https://github.com/ViciApp/vici-app/commit/7aec2cd170b596dee45cbfd571d63c40b4687db5))
* **repo:** read satellite ids from juno.config ([#1526](https://github.com/ViciApp/vici-app/issues/1526)) ([5ef91b2](https://github.com/ViciApp/vici-app/commit/5ef91b2ad133931a30a2a3f69327e13b4f6bfe55))


### Continuous Integration

* **repo:** fail lint on an em dash or a spaced en dash ([#1512](https://github.com/ViciApp/vici-app/issues/1512)) ([786e243](https://github.com/ViciApp/vici-app/commit/786e243df510c0ff8cd9c0a3e53aeb041deb3ea8))

## [1.8.56](https://github.com/ViciApp/vici-app/compare/v1.8.55...v1.8.56) (2026-11-14)


### Bug Fixes

* **frontend:** drop em dashes from UI strings, glyphs and config ([#1507](https://github.com/ViciApp/vici-app/issues/1507)) ([04b10ca](https://github.com/ViciApp/vici-app/commit/04b10ca401ea9a0d3ec194bbe933c7da8ecded89))
* **i18n:** drop em dashes from the app copy in every locale ([#1510](https://github.com/ViciApp/vici-app/issues/1510)) ([625d7e6](https://github.com/ViciApp/vici-app/commit/625d7e6ad9c515d32f2154e1c5c1235f2a77a942))
* **legal:** drop em dashes from the legal documents ([#1508](https://github.com/ViciApp/vici-app/issues/1508)) ([60e40ca](https://github.com/ViciApp/vici-app/commit/60e40ca0b30ca54d019c0863f81bb5eebf7ea3e7))


### Documentation

* **ai:** ban the whole betting lexicon in every locale, not just "bet" ([#1492](https://github.com/ViciApp/vici-app/issues/1492)) ([1ffcd15](https://github.com/ViciApp/vici-app/commit/1ffcd150b99a061213c7169af7ef9057fd91dd46))
* **ai:** describe the satellite wire format as it is (camelCase) ([#1499](https://github.com/ViciApp/vici-app/issues/1499)) ([6faca9f](https://github.com/ViciApp/vici-app/commit/6faca9f40f1f28815eff59480a0f70f3b9c3dca4))
* **ai:** drop em dashes from the historical specs ([#1509](https://github.com/ViciApp/vici-app/issues/1509)) ([79bdb6a](https://github.com/ViciApp/vici-app/commit/79bdb6ae0b3d4859c0b51e345cc4824af9a3e4cb))
* **frontend:** drop em dashes from code comments in src/lib ([#1496](https://github.com/ViciApp/vici-app/issues/1496)) ([4516d32](https://github.com/ViciApp/vici-app/commit/4516d3267ebb53da064ac5e8deed077420baf6ee))
* **frontend:** drop em dashes from comments in components, routes and styles ([#1497](https://github.com/ViciApp/vici-app/issues/1497)) ([88d21a1](https://github.com/ViciApp/vici-app/commit/88d21a1b049244740d388195dedd0f5d04d43527))
* **frontend:** drop the last em dashes from code comments ([#1505](https://github.com/ViciApp/vici-app/issues/1505)) ([40c5e83](https://github.com/ViciApp/vici-app/commit/40c5e83c97fdadf58a4311a339e5593ba53abe69))
* **repo:** drop em dashes from the docs and the root readmes ([#1506](https://github.com/ViciApp/vici-app/issues/1506)) ([8e75861](https://github.com/ViciApp/vici-app/commit/8e7586183f647decb8f6760ec48797d7e434f0fa))
* **satellite:** drop em dashes from code comments ([#1495](https://github.com/ViciApp/vici-app/issues/1495)) ([217fd14](https://github.com/ViciApp/vici-app/commit/217fd14b2aa83505283909ffda7976932240bc46))


### Miscellaneous Chores

* **officina:** list the agent docs pages by area ([#1501](https://github.com/ViciApp/vici-app/issues/1501)) ([01b4be3](https://github.com/ViciApp/vici-app/commit/01b4be314f8519d5ce452135b01b642bf1f47389))


### Code Refactoring

* **backend:** month-anchor helpers live in lib/time ([#1500](https://github.com/ViciApp/vici-app/issues/1500)) ([ff35586](https://github.com/ViciApp/vici-app/commit/ff35586f7fdd0ae398ddc4b73e623938a260aa20))
* **backend:** one owner for hour and day durations ([#1494](https://github.com/ViciApp/vici-app/issues/1494)) ([1cfdca9](https://github.com/ViciApp/vici-app/commit/1cfdca97b5d890e95ed90c6fc29ca666f8170bcc))
* **frontend:** market.utils uses the shared time constants ([#1503](https://github.com/ViciApp/vici-app/issues/1503)) ([ed25f88](https://github.com/ViciApp/vici-app/commit/ed25f883ebca404e46ad94d6c1f7073d4927fcd1))
* **repo:** delete code nothing uses ([#1491](https://github.com/ViciApp/vici-app/issues/1491)) ([ff5baf8](https://github.com/ViciApp/vici-app/commit/ff5baf8686cc0fe98c4615389d3b7ff1f81355ea))
* **repo:** delete the code the last cleanup left unused ([#1504](https://github.com/ViciApp/vici-app/issues/1504)) ([9b7e393](https://github.com/ViciApp/vici-app/commit/9b7e39336d5ae6317d6ef1434c55361cdcb5533a))
* **satellite:** use the shared time constants everywhere ([#1502](https://github.com/ViciApp/vici-app/issues/1502)) ([ee20a70](https://github.com/ViciApp/vici-app/commit/ee20a708eb0e8c0903d8c36b66e59b10aa570d9b))

## [1.8.55](https://github.com/ViciApp/vici-app/compare/v1.8.54...v1.8.55) (2026-11-13)


### Bug Fixes

* **ui:** open Banner links with rel noopener ([#1484](https://github.com/ViciApp/vici-app/issues/1484)) ([8feab80](https://github.com/ViciApp/vici-app/commit/8feab805136d24bfcf4858f4d6e2a931a5596359))


### Documentation

* **ai:** match the agent docs to the code ([#1485](https://github.com/ViciApp/vici-app/issues/1485)) ([f1d4b7f](https://github.com/ViciApp/vici-app/commit/f1d4b7f80e3dfb4e154e978d2dbc6702285ce08e))
* **release:** force a release after a security advisory merge ([#1478](https://github.com/ViciApp/vici-app/issues/1478)) ([46285e1](https://github.com/ViciApp/vici-app/commit/46285e1684df1f3e16327d2891ecb4bba5e7c64b))


### Miscellaneous Chores

* **repo:** drop the last em and en dashes outside ranges ([#1486](https://github.com/ViciApp/vici-app/issues/1486)) ([a72aa77](https://github.com/ViciApp/vici-app/commit/a72aa77f08f41ceb42cd0b985a01724f74d3c75b))


### Code Refactoring

* **backend:** drop the as-unknown-as casts ([#1483](https://github.com/ViciApp/vici-app/issues/1483)) ([0b7777e](https://github.com/ViciApp/vici-app/commit/0b7777eb44e7b347c5cb540abf9c2231eaf97bb7))
* **backend:** one MONTH_ANCHOR_RE ([#1490](https://github.com/ViciApp/vici-app/issues/1490)) ([123d5f9](https://github.com/ViciApp/vici-app/commit/123d5f9c2143cb8188de5c868b05b3a74de43237))
* **backend:** one owner for engine read helpers ([#1489](https://github.com/ViciApp/vici-app/issues/1489)) ([cf13407](https://github.com/ViciApp/vici-app/commit/cf134072c8d8238d35530febddc0a9ab0d87c616))
* **frontend:** one owner for month anchors ([#1487](https://github.com/ViciApp/vici-app/issues/1487)) ([6e40ebb](https://github.com/ViciApp/vici-app/commit/6e40ebbd04a1cc2eb48d6fc6a971f3099683fe1a))
* **frontend:** type the A2HS window field ([#1482](https://github.com/ViciApp/vici-app/issues/1482)) ([cda6e5a](https://github.com/ViciApp/vici-app/commit/cda6e5a9ece3d38b498619a381a9aabfd18ec539))
* **satellite:** one persistAward for the VXP award services ([#1481](https://github.com/ViciApp/vici-app/issues/1481)) ([68b1828](https://github.com/ViciApp/vici-app/commit/68b182817592a1dfbf37b0ba0970d14c87e7c9d7))
* **satellite:** use the shared ns and day constants ([#1488](https://github.com/ViciApp/vici-app/issues/1488)) ([21e8aed](https://github.com/ViciApp/vici-app/commit/21e8aed638c421b1ca627ec7cc50ccacb5ee7f37))


### Build System

* **satellite:** type-check the satellite in npm run check ([#1480](https://github.com/ViciApp/vici-app/issues/1480)) ([fdb0512](https://github.com/ViciApp/vici-app/commit/fdb0512d66cb318620674696ee10754974d4466e))

## [1.8.54](https://github.com/ViciApp/vici-app/compare/v1.8.53...v1.8.54) (2026-11-12)


### Bug Fixes

* **backend:** require RESEND_API_KEY in production ([#1477](https://github.com/ViciApp/vici-app/issues/1477)) ([a40d8ac](https://github.com/ViciApp/vici-app/commit/a40d8ac63f743c3b9814b147cec1924369529161))
* **backend:** validate the withdrawal destination per chain ([#1476](https://github.com/ViciApp/vici-app/issues/1476)) ([f91d112](https://github.com/ViciApp/vici-app/commit/f91d112e94a10febd1603a9f39ca6d8c38560e64))


### Documentation

* **ai:** drop em dashes from the agent docs ([#1475](https://github.com/ViciApp/vici-app/issues/1475)) ([c121202](https://github.com/ViciApp/vici-app/commit/c121202664450feb2e09556a1b9cf4c12818d60c))
* **frontend:** describe the consensus dial needle as it is drawn ([#1466](https://github.com/ViciApp/vici-app/issues/1466)) ([5278c49](https://github.com/ViciApp/vici-app/commit/5278c494bff3224e68521e18dd70e14d91065aea))


### Code Refactoring

* **backend:** keep one ms-to-ns conversion in lib/time ([#1462](https://github.com/ViciApp/vici-app/issues/1462)) ([1184f9a](https://github.com/ViciApp/vici-app/commit/1184f9aeac699c3c2ce8f2b38bcc33716597f093))
* **backend:** keep one optionalMs in lib/time ([#1473](https://github.com/ViciApp/vici-app/issues/1473)) ([18b4ff0](https://github.com/ViciApp/vici-app/commit/18b4ff0845e61113fc2354e50ef52b1d37eb779a))
* **backend:** move route SQL into domain functions ([#1474](https://github.com/ViciApp/vici-app/issues/1474)) ([71f8c2b](https://github.com/ViciApp/vici-app/commit/71f8c2bf876aa9b04ca0daec1ffa5a787d6ba62d))
* **backend:** shape league member rows in one place ([#1471](https://github.com/ViciApp/vici-app/issues/1471)) ([417946d](https://github.com/ViciApp/vici-app/commit/417946d4663c8ce1a8ac9045942cd6231469bbf4))
* **backend:** share the 503 status helper from lib/http ([#1469](https://github.com/ViciApp/vici-app/issues/1469)) ([8a5407a](https://github.com/ViciApp/vici-app/commit/8a5407a2be9c640238118e6152af95f4274323ed))
* **frontend:** keep one isRegisteredLocale guard in locale.constants ([#1464](https://github.com/ViciApp/vici-app/issues/1464)) ([bba8cef](https://github.com/ViciApp/vici-app/commit/bba8cefd75c14ac743f2f409e3b7ba08c40ee86d))
* **frontend:** move median from types to stats.utils ([#1463](https://github.com/ViciApp/vici-app/issues/1463)) ([6989ce5](https://github.com/ViciApp/vici-app/commit/6989ce5817baf48f8d7e99ca721552a49e992660))
* **frontend:** read the Vite env through one viteEnv in app.env ([#1468](https://github.com/ViciApp/vici-app/issues/1468)) ([e57737c](https://github.com/ViciApp/vici-app/commit/e57737cbd83812a76180ee6e5c297029932a8a82))
* **frontend:** size whole VXP in base units through one vxpBaseUnits ([#1472](https://github.com/ViciApp/vici-app/issues/1472)) ([7368129](https://github.com/ViciApp/vici-app/commit/7368129ab7301c4f14fa4b080538a90398c96a32))
* **satellite:** move the composed profile asserts into their services ([#1465](https://github.com/ViciApp/vici-app/issues/1465)) ([502fb9b](https://github.com/ViciApp/vici-app/commit/502fb9b9edbea0db4641eabae02eddbb81ae0210))
* **satellite:** read the controller caller through one authz helper ([#1470](https://github.com/ViciApp/vici-app/issues/1470)) ([b6e230e](https://github.com/ViciApp/vici-app/commit/b6e230e51e984fbca95d6b2f94669d098d2bfef6))


### Continuous Integration

* **officina:** ask Copilot to review Officina's pull requests ([#1461](https://github.com/ViciApp/vici-app/issues/1461)) ([f6341c8](https://github.com/ViciApp/vici-app/commit/f6341c8642dc80cab6a397e9fc829292c3da8493))

## [1.8.53](https://github.com/ViciApp/vici-app/compare/v1.8.52...v1.8.53) (2026-11-12)


### Documentation

* **ai:** link the universal standard and document the web2 API ([#1443](https://github.com/ViciApp/vici-app/issues/1443)) ([9e1b211](https://github.com/ViciApp/vici-app/commit/9e1b21173ef7946b0fce83b2149e9cc51cf18815))
* **ai:** point frontend docs at the components that replaced removed ones ([#1453](https://github.com/ViciApp/vici-app/issues/1453)) ([f4631c7](https://github.com/ViciApp/vici-app/commit/f4631c7548c07df7872c5b8567dddb6be90d9ad4))
* **ai:** say the merge queue ruleset belongs to this repository ([#1455](https://github.com/ViciApp/vici-app/issues/1455)) ([019baba](https://github.com/ViciApp/vici-app/commit/019baba1356f8dd9efb014e5107ad43a6df1d8b7))


### Miscellaneous Chores

* **e2e:** Update Playwright E2E Snapshots ([#1442](https://github.com/ViciApp/vici-app/issues/1442)) ([a690b55](https://github.com/ViciApp/vici-app/commit/a690b55e5a7a1723c0ec72d00daf81dd49beb50f))
* **lint:** ratchet complexity, depth, params and file size against a baseline ([#1444](https://github.com/ViciApp/vici-app/issues/1444)) ([d2f5eca](https://github.com/ViciApp/vici-app/commit/d2f5ecaf4053d91d1287b0b59e07fe6bd1c57819))


### Code Refactoring

* **backend:** keep one concatBytes in lib ([#1459](https://github.com/ViciApp/vici-app/issues/1459)) ([3cd2f70](https://github.com/ViciApp/vici-app/commit/3cd2f70f52ec5831e9123227eaaa8cb6b11f13f9))
* **backend:** keep one UUID_RE in lib ([#1456](https://github.com/ViciApp/vici-app/issues/1456)) ([924629c](https://github.com/ViciApp/vici-app/commit/924629cda0c791b4c6f7e22bdb621eb8db7be3f5))
* **backend:** move the guarded profile write into profiles/profile-write.ts ([#1452](https://github.com/ViciApp/vici-app/issues/1452)) ([3e21ce2](https://github.com/ViciApp/vici-app/commit/3e21ce286d00d3c991383cd2cf59f4d2b515cc13))
* **backend:** read the session once in the admin gate ([#1449](https://github.com/ViciApp/vici-app/issues/1449)) ([08d1a1c](https://github.com/ViciApp/vici-app/commit/08d1a1cb56131c2a6fa5d855d8e7bd0183ea0b45))
* **backend:** share StatusContext and badRequest from lib/http ([#1446](https://github.com/ViciApp/vici-app/issues/1446)) ([dc5ca56](https://github.com/ViciApp/vici-app/commit/dc5ca56c58cb29bf24f1fea22a77864997f432c9))
* **frontend:** copy to the clipboard through clipboard.utils ([#1457](https://github.com/ViciApp/vici-app/issues/1457)) ([7f805da](https://github.com/ViciApp/vici-app/commit/7f805da979e0f0b948c90c87c0fd54457d675de9))
* **frontend:** draw both consensus dials from one consensusLean helper ([#1460](https://github.com/ViciApp/vici-app/issues/1460)) ([3920d2d](https://github.com/ViciApp/vici-app/commit/3920d2d5274ecf0045ba848d8506c7287355fdfb))
* **frontend:** keep one UTF-8 FNV-1a 64 in hash.utils ([#1447](https://github.com/ViciApp/vici-app/issues/1447)) ([219160c](https://github.com/ViciApp/vici-app/commit/219160ca0110f653331bfdc917eb30ec6299b481))
* **frontend:** read the welcome nav theme options from theme.store ([#1451](https://github.com/ViciApp/vici-app/issues/1451)) ([dd07eb6](https://github.com/ViciApp/vici-app/commit/dd07eb6654bb51fd4912b86155d0e8eef6103768))
* **frontend:** use format.utils for the tournament accuracy label ([#1450](https://github.com/ViciApp/vici-app/issues/1450)) ([4255c90](https://github.com/ViciApp/vici-app/commit/4255c904d13dcb7467bf5db22f32d18dd9fb1148))
* **satellite:** move the VXP ledger transfer to vxp-payout.services ([#1448](https://github.com/ViciApp/vici-app/issues/1448)) ([2659421](https://github.com/ViciApp/vici-app/commit/2659421cc8ac78a11cd801d10069e263876034b8))
* **satellite:** name the caller-role checks authz.services.ts ([#1458](https://github.com/ViciApp/vici-app/issues/1458)) ([895c687](https://github.com/ViciApp/vici-app/commit/895c687e7ce0bb6a18dc8cd98523ad01c2389ae1))


### Continuous Integration

* **pr-checks:** run the org-wide pull request checks and document the merge queue ([#1454](https://github.com/ViciApp/vici-app/issues/1454)) ([980d566](https://github.com/ViciApp/vici-app/commit/980d5662eaad21df107f0600ce1af80d969e894d))

## [1.8.52](https://github.com/ViciApp/vici-app/compare/v1.8.51...v1.8.52) (2026-11-05)


### Miscellaneous Chores

* **backend:** bump [@noble](https://github.com/noble) and [@scure](https://github.com/scure) to v2 ([#1440](https://github.com/ViciApp/vici-app/issues/1440)) ([3c3ff87](https://github.com/ViciApp/vici-app/commit/3c3ff875266fdcd4d75139a645f1ab361c8341a7))
* **backend:** bump TypeScript to 6 ([#1441](https://github.com/ViciApp/vici-app/issues/1441)) ([be33bf0](https://github.com/ViciApp/vici-app/commit/be33bf0b771f48f812919d039077f1cfb671f052))
* **ci:** move to Node 26 ([#1438](https://github.com/ViciApp/vici-app/issues/1438)) ([0302e84](https://github.com/ViciApp/vici-app/commit/0302e842229da8c38e63597b2cec098a3a3477f7))
* **frontend:** migrate to SvelteKit 3 ([#1437](https://github.com/ViciApp/vici-app/issues/1437)) ([df880ed](https://github.com/ViciApp/vici-app/commit/df880ed935e6920804f8292bda485d64b23781f6))


### Code Refactoring

* **frontend:** replace config aliases with subpath imports ([#1439](https://github.com/ViciApp/vici-app/issues/1439)) ([21178e2](https://github.com/ViciApp/vici-app/commit/21178e217a616bb8afba5c2e9fefe644c58acd8c))


### Continuous Integration

* **workflows:** pass client-id to create-github-app-token ([#1435](https://github.com/ViciApp/vici-app/issues/1435)) ([74a2910](https://github.com/ViciApp/vici-app/commit/74a2910609c64aba60abae8e9858d8a29454e20f))

## [1.8.51](https://github.com/ViciApp/vici-app/compare/v1.8.50...v1.8.51) (2026-11-02)


### Bug Fixes

* **custody:** hold and book the network fee on withdrawals ([#1432](https://github.com/ViciApp/vici-app/issues/1432)) ([ead154c](https://github.com/ViciApp/vici-app/commit/ead154c4b64a6dd9812466ecd0be357adf7c3806))
* **wallet:** offer only withdrawable tokens in Send on the web2 backend ([#1431](https://github.com/ViciApp/vici-app/issues/1431)) ([efa6a81](https://github.com/ViciApp/vici-app/commit/efa6a81dc2f12a4617430017e6f2129feedf857c))
* **watcher:** filter EVM token logs by contract and recipient ([#1430](https://github.com/ViciApp/vici-app/issues/1430)) ([cd37021](https://github.com/ViciApp/vici-app/commit/cd37021a80b61f44eb80987abf548175b59e471a))


### Tests

* **backend:** draw tournament months from a reserved range ([#1429](https://github.com/ViciApp/vici-app/issues/1429)) ([9a59e03](https://github.com/ViciApp/vici-app/commit/9a59e03f383c35605ef312a89ef57f61b7e35851))
* **vxp:** keep the streak backfill tests green on a reused database ([#1434](https://github.com/ViciApp/vici-app/issues/1434)) ([4c05c2f](https://github.com/ViciApp/vici-app/commit/4c05c2f3c23bacfc1b6fc3011b5ac29b7d4561fa))

## [1.8.50](https://github.com/ViciApp/vici-app/compare/v1.8.49...v1.8.50) (2026-11-02)


### Bug Fixes

* **custody:** recover stuck withdrawals and refund only on a definite rejection ([#1427](https://github.com/ViciApp/vici-app/issues/1427)) ([4d13f2c](https://github.com/ViciApp/vici-app/commit/4d13f2c1c9de895e0bcb8610bec8101c1dc53e5c))
* **vxp:** log the streak backfill job only when something is pending ([#1424](https://github.com/ViciApp/vici-app/issues/1424)) ([4d9161b](https://github.com/ViciApp/vici-app/commit/4d9161b18cd2728c34c62dca94c98a5ab394b69e))
* **wallet:** reject VXP withdrawals explicitly ([#1425](https://github.com/ViciApp/vici-app/issues/1425)) ([61d643a](https://github.com/ViciApp/vici-app/commit/61d643a26c5bb73dd2566ba09256d2e70fe8a93c))


### Tests

* **backend:** make profile-guards and affiliation-stats fixtures collision-free ([#1426](https://github.com/ViciApp/vici-app/issues/1426)) ([43d155e](https://github.com/ViciApp/vici-app/commit/43d155e09a52ea586c67c0185c6bb7fb2ca6dc5b))

## [1.8.49](https://github.com/ViciApp/vici-app/compare/v1.8.48...v1.8.49) (2026-11-02)


### Bug Fixes

* **custody:** confirm submitted withdrawals from the chain ([#1411](https://github.com/ViciApp/vici-app/issues/1411)) ([4bbfdba](https://github.com/ViciApp/vici-app/commit/4bbfdba947c75d23b6133189fe296c035507c364))


### Miscellaneous Chores

* **backend-deps-dev:** bump @types/bun from 1.4.3 to 1.4.4 in /backend ([#1386](https://github.com/ViciApp/vici-app/issues/1386)) ([ac06d2a](https://github.com/ViciApp/vici-app/commit/ac06d2a93e623cbbc6c3ae22cccb8c48ff80a644))
* **dependabot:** check for updates monthly instead of weekly ([#1410](https://github.com/ViciApp/vici-app/issues/1410)) ([2d78714](https://github.com/ViciApp/vici-app/commit/2d7871444a6bf04e384df24a028b2c1eb82b2b8f))
* **npm-deps-dev:** bump @alloc/quick-lru from 5.2.0 to 5.3.0 ([#1418](https://github.com/ViciApp/vici-app/issues/1418)) ([18abc0d](https://github.com/ViciApp/vici-app/commit/18abc0dce7e368fc28e4f25928361adfac9f62ab))
* **npm-deps-dev:** bump @sveltejs/vite-plugin-svelte from 7.3.0 to 7.3.1 ([#1387](https://github.com/ViciApp/vici-app/issues/1387)) ([f31f26a](https://github.com/ViciApp/vici-app/commit/f31f26a23492e145508d9d5a0fcf6ae6df59c5ec))
* **npm-deps-dev:** bump eslint-plugin-prettier from 5.5.6 to 5.5.7 ([#1416](https://github.com/ViciApp/vici-app/issues/1416)) ([57b2375](https://github.com/ViciApp/vici-app/commit/57b2375cb23ee17d1fc4c5ea2f59638fa282541c))
* **npm-deps-dev:** bump napi-postinstall from 0.3.4 to 0.3.7 ([#1390](https://github.com/ViciApp/vici-app/issues/1390)) ([acdffe1](https://github.com/ViciApp/vici-app/commit/acdffe1bc275f5ae0cc980a8f649ba90a566b848))
* **npm-deps-dev:** bump prettier from 3.9.6 to 3.9.10 ([#1421](https://github.com/ViciApp/vici-app/issues/1421)) ([60ec4c6](https://github.com/ViciApp/vici-app/commit/60ec4c63f11ed4164cfe9be992a5c755a3938521))
* **npm-deps-dev:** bump rolldown from 1.2.9 to 1.2.16 ([#1385](https://github.com/ViciApp/vici-app/issues/1385)) ([6a453d7](https://github.com/ViciApp/vici-app/commit/6a453d7fd02eed31bf20058f0d7f20bff5807973))
* **npm-deps-dev:** bump svelte from 5.56.9 to 5.57.2 ([#1420](https://github.com/ViciApp/vici-app/issues/1420)) ([af59041](https://github.com/ViciApp/vici-app/commit/af590413b88b0754aa2ae99e707e9faaa5ff5248))
* **npm-deps-dev:** bump svelte-check from 4.7.6 to 4.7.7 ([#1392](https://github.com/ViciApp/vici-app/issues/1392)) ([f14b10e](https://github.com/ViciApp/vici-app/commit/f14b10e7fcf1895424b0adc45e0adfe1087b794d))
* **npm-deps-dev:** bump svelte-eslint-parser from 1.8.1 to 1.10.0 ([#1415](https://github.com/ViciApp/vici-app/issues/1415)) ([0c9246a](https://github.com/ViciApp/vici-app/commit/0c9246ae776b2a7ae08e74337d091957c1ac691a))
* **npm-deps-dev:** bump tsx from 4.23.12 to 4.23.15 ([#1417](https://github.com/ViciApp/vici-app/issues/1417)) ([640f0d7](https://github.com/ViciApp/vici-app/commit/640f0d73c7d79fe68b89957353691bc1c26efc0d))
* **npm-deps-dev:** bump vite from 8.2.1 to 8.3.5 ([#1399](https://github.com/ViciApp/vici-app/issues/1399)) ([2432af5](https://github.com/ViciApp/vici-app/commit/2432af566b6b941b79c66a450a4080c910fc5eaa))
* **npm-deps:** bump @lucide/svelte from 1.47.0 to 1.61.0 ([#1414](https://github.com/ViciApp/vici-app/issues/1414)) ([e637e89](https://github.com/ViciApp/vici-app/commit/e637e89ab9340fda5886856d61118641ac4877a1))
* **npm-deps:** bump acorn from 8.18.0 to 8.19.0 ([#1383](https://github.com/ViciApp/vici-app/issues/1383)) ([3a6cd42](https://github.com/ViciApp/vici-app/commit/3a6cd4282f09e1ba459e92c3144f9a5c4bdf90b1))
* **npm-deps:** bump asn1js from 3.0.10 to 3.1.0 ([#1391](https://github.com/ViciApp/vici-app/issues/1391)) ([30c6851](https://github.com/ViciApp/vici-app/commit/30c68516ede84b6bfd6e0dea549bc22bc28fc8c9))
* **npm-deps:** bump nanoid from 6.0.1 to 6.0.2 ([#1393](https://github.com/ViciApp/vici-app/issues/1393)) ([0acba59](https://github.com/ViciApp/vici-app/commit/0acba59400a768447cf67c465f85cb7359e96fac))
* **npm-deps:** bump postcss-selector-parser from 7.1.5 to 7.1.7 ([#1398](https://github.com/ViciApp/vici-app/issues/1398)) ([7e30b76](https://github.com/ViciApp/vici-app/commit/7e30b7633529aa7bceb7fbc093ac22cda87a2b5e))
* **npm-deps:** bump zimmerframe from 1.1.4 to 1.1.5 ([#1389](https://github.com/ViciApp/vici-app/issues/1389)) ([4aa57b9](https://github.com/ViciApp/vici-app/commit/4aa57b9cc9a73110f29d4b9d2f9d666f97da7f41))
* **npm-deps:** drop the ws override now that ethers pins a patched ws ([#1423](https://github.com/ViciApp/vici-app/issues/1423)) ([62cbf8e](https://github.com/ViciApp/vici-app/commit/62cbf8ecb2817bd20fea527591245d6d9d03beff))

## [1.8.48](https://github.com/ViciApp/vici-app/compare/v1.8.47...v1.8.48) (2026-11-02)


### Bug Fixes

* **watcher:** bound the deposit tick, isolate failed reads, credit repeated balances ([#1407](https://github.com/ViciApp/vici-app/issues/1407)) ([8f6d650](https://github.com/ViciApp/vici-app/commit/8f6d650baba9698f4b0b3487c9974ded2df8e212))

## [1.8.47](https://github.com/ViciApp/vici-app/compare/v1.8.46...v1.8.47) (2026-11-02)


### Bug Fixes

* **engine:** answer expected order rejections with stable 4xx codes ([#1406](https://github.com/ViciApp/vici-app/issues/1406)) ([41d4e43](https://github.com/ViciApp/vici-app/commit/41d4e43d79af8eb2394abc9c24d78469ed0975c2))
* **wallet:** correct the ckBTC and ckETH ledger ids ([#1405](https://github.com/ViciApp/vici-app/issues/1405)) ([d4b16f8](https://github.com/ViciApp/vici-app/commit/d4b16f8e7276ab26296624dd847d1d7d634d705f))

## [1.8.46](https://github.com/ViciApp/vici-app/compare/v1.8.45...v1.8.46) (2026-11-01)


### Bug Fixes

* **landing:** remove the finished World Cup from the home page ([#1403](https://github.com/ViciApp/vici-app/issues/1403)) ([850094a](https://github.com/ViciApp/vici-app/commit/850094a1f332f93f2bc3a3d582841af393b44225))

## [1.8.45](https://github.com/ViciApp/vici-app/compare/v1.8.44...v1.8.45) (2026-11-01)


### Bug Fixes

* **wallet:** show live VXP and fund collateral deposits on web2 ([#1401](https://github.com/ViciApp/vici-app/issues/1401)) ([3b79e24](https://github.com/ViciApp/vici-app/commit/3b79e247457b40154d8b82daaf504f535863a49c))

## [1.8.44](https://github.com/ViciApp/vici-app/compare/v1.8.43...v1.8.44) (2026-10-31)


### Bug Fixes

* **ci:** make satellite upgrades real again ([#1394](https://github.com/ViciApp/vici-app/issues/1394)) ([83f49bb](https://github.com/ViciApp/vici-app/commit/83f49bbe3f852692671d031815dee385be018d66))
* **engine:** read settlement statuses in bulk on web2 ([#1396](https://github.com/ViciApp/vici-app/issues/1396)) ([e1a892a](https://github.com/ViciApp/vici-app/commit/e1a892aed536252ea3a74781b3b1b3dc8453ad02))
* **scripts:** parse deck dates as UTC when deploying markets ([#1397](https://github.com/ViciApp/vici-app/issues/1397)) ([e925139](https://github.com/ViciApp/vici-app/commit/e925139e601c27580979545bb1483b615ca4580b))

## [1.8.43](https://github.com/ViciApp/vici-app/compare/v1.8.42...v1.8.43) (2026-10-30)


### Bug Fixes

* **menagerie:** seed the trophy ledger only after the owner's signals settle ([#1382](https://github.com/ViciApp/vici-app/issues/1382)) ([e691e49](https://github.com/ViciApp/vici-app/commit/e691e494ac29bbb44c52cca3c04c4937fd09f94c))


### Miscellaneous Chores

* **icdc-core:** bump version to v0.1.8 ([#1380](https://github.com/ViciApp/vici-app/issues/1380)) ([df80ece](https://github.com/ViciApp/vici-app/commit/df80ece3cd26368f4103d755981af2aa4cc64d16))
* **officina:** merges ship nothing, copy auto-verifies, wider red lane and builder checks ([#1362](https://github.com/ViciApp/vici-app/issues/1362)) ([c20b2ef](https://github.com/ViciApp/vici-app/commit/c20b2ef8bdea80ff25fe1ce095f88a23c7863247))


### Tests

* **e2e:** dismiss the Menagerie trophy reveal before signed-in snapshots ([#1377](https://github.com/ViciApp/vici-app/issues/1377)) ([77ecb2a](https://github.com/ViciApp/vici-app/commit/77ecb2ae65fa087427a61b7b2021044771f92adf))


### Continuous Integration

* **actions:** land regenerated files through a shared apply-changes action ([#1379](https://github.com/ViciApp/vici-app/issues/1379)) ([c920512](https://github.com/ViciApp/vici-app/commit/c920512c6469666ed1e7c89e957c39d054b7072f))
* **bindings:** run the bindings check as its own workflow ([#1378](https://github.com/ViciApp/vici-app/issues/1378)) ([c17b0f9](https://github.com/ViciApp/vici-app/commit/c17b0f9ebf85fdd76719bb4c418aa1b5782f4e8d))
* **checks:** add a -pass aggregator to every PR workflow ([#1381](https://github.com/ViciApp/vici-app/issues/1381)) ([a3a8446](https://github.com/ViciApp/vici-app/commit/a3a8446a3377c1e17f7d533acf5d66cd9c591fb7))
* **icdc-core:** split version bump from bindings regeneration ([#1374](https://github.com/ViciApp/vici-app/issues/1374)) ([cdf9809](https://github.com/ViciApp/vici-app/commit/cdf9809302787a0b3eaec622f418f2071422d336))

## [1.8.42](https://github.com/ViciApp/vici-app/compare/v1.8.41...v1.8.42) (2026-10-28)


### Features

* **backend:** open the beta gate to new users while holding legacy accounts until cutover ([#1331](https://github.com/ViciApp/vici-app/issues/1331)) ([b1d23a2](https://github.com/ViciApp/vici-app/commit/b1d23a23b48e8c6f01cbc4f6afde2b85ad8e51ba))
* **web3:** send new users on vici.market to vici.app ([#1334](https://github.com/ViciApp/vici-app/issues/1334)) ([ebdde50](https://github.com/ViciApp/vici-app/commit/ebdde501a932f9a5991353a3bf58baf90aa3fab7))
* **web3:** tell vici.market users that VICI is moving to vici.app ([#1338](https://github.com/ViciApp/vici-app/issues/1338)) ([58c5d75](https://github.com/ViciApp/vici-app/commit/58c5d751f7879f22e9d49d3dff0a5492cbfd2065))


### Bug Fixes

* **backend:** never re-pay imported VXP awards when the treasury turns on ([#1333](https://github.com/ViciApp/vici-app/issues/1333)) ([a9a7b12](https://github.com/ViciApp/vici-app/commit/a9a7b12238367cfba0fad022953b32f083a9aa81))
* **backend:** serve engine reads with a reader identity and treat missing accounts as empty ([#1332](https://github.com/ViciApp/vici-app/issues/1332)) ([8da80b3](https://github.com/ViciApp/vici-app/commit/8da80b3bef8d883c2abeadadacbf6fc46f4f09bb))
* **backend:** sync vendored satellite declarations with bindgen 0.4.1 headers ([#1373](https://github.com/ViciApp/vici-app/issues/1373)) ([9d87eee](https://github.com/ViciApp/vici-app/commit/9d87eeed523966b978e9c7fdcb0e705c99dbd687))
* **i18n:** replace wager wording in battle copy ([#1330](https://github.com/ViciApp/vici-app/issues/1330)) ([61a7f16](https://github.com/ViciApp/vici-app/commit/61a7f16ff8f4a10b8ff91c7182c621292a2f25dc))
* **web3:** keep the moved screen across the auth worker's sign-out reload ([#1336](https://github.com/ViciApp/vici-app/issues/1336)) ([f5c0efb](https://github.com/ViciApp/vici-app/commit/f5c0efbc280421e6b9b1cc17739ecc0153005815))


### Documentation

* **spec:** keep spec asset folders after merge ([#1328](https://github.com/ViciApp/vici-app/issues/1328)) ([26efa5f](https://github.com/ViciApp/vici-app/commit/26efa5f47e8749aaafd3d2a41fe3dcb1619fe379))


### Miscellaneous Chores

* **backend-deps-dev:** bump @types/bun from 1.4.2 to 1.4.3 in /backend ([#1359](https://github.com/ViciApp/vici-app/issues/1359)) ([c9e77d9](https://github.com/ViciApp/vici-app/commit/c9e77d951490feec052830f0f9db4172bd01c21f))
* **backend-deps:** bump @dfinity/utils from 4.2.1 to 5.0.0 in /backend ([#1343](https://github.com/ViciApp/vici-app/issues/1343)) ([5cc742a](https://github.com/ViciApp/vici-app/commit/5cc742a370389e2ae270d0209e7a41411156b170))
* **backend-deps:** bump @icp-sdk/canisters from 3.6.0 to 4.0.0 in /backend ([#1342](https://github.com/ViciApp/vici-app/issues/1342)) ([f4bf755](https://github.com/ViciApp/vici-app/commit/f4bf755306d94b86d23bc05057ae8fda6860d8d3))
* **backend-deps:** bump @icp-sdk/core from 5.4.0 to 6.1.1 in /backend ([#1360](https://github.com/ViciApp/vici-app/issues/1360)) ([c84851e](https://github.com/ViciApp/vici-app/commit/c84851e05977f87e96ded1c911c9ccdcf5afcd11))
* **backend-deps:** bump file-type from 22.1.1 to 22.2.0 in /backend ([#1358](https://github.com/ViciApp/vici-app/issues/1358)) ([db23698](https://github.com/ViciApp/vici-app/commit/db2369855b202ed0fe12d21c7fcb07da7e631f37))
* **backend-deps:** bump pg from 8.23.0 to 8.23.1 in /backend ([#1353](https://github.com/ViciApp/vici-app/issues/1353)) ([5c1367f](https://github.com/ViciApp/vici-app/commit/5c1367f24a40f6dd489e9c241395430c47f5fedc))
* **backend-deps:** bump sharp from 0.35.4 to 0.35.5 in /backend ([#1354](https://github.com/ViciApp/vici-app/issues/1354)) ([f3e0017](https://github.com/ViciApp/vici-app/commit/f3e00177df6d61cef01f53c97bf364a7f2193e8e))
* **e2e:** Update Playwright E2E Snapshots ([#1337](https://github.com/ViciApp/vici-app/issues/1337)) ([b208b71](https://github.com/ViciApp/vici-app/commit/b208b71d8cb323aa0fad19491f5cdad27a114386))
* **github-actions:** bump actions/create-github-app-token from 3.2.0 to 3.3.0 ([#1357](https://github.com/ViciApp/vici-app/issues/1357)) ([bd64bac](https://github.com/ViciApp/vici-app/commit/bd64bac797aed0117bafe6771fbf78a33e6e4d0e))
* **github-actions:** bump actions/download-artifact from 8.0.1 to 8.0.2 ([#1356](https://github.com/ViciApp/vici-app/issues/1356)) ([fa33d1c](https://github.com/ViciApp/vici-app/commit/fa33d1caf8c2e8749627c649a0fb20f1a9a5718f))
* **github-actions:** bump actions/upload-artifact from 7.0.1 to 7.0.2 ([#1355](https://github.com/ViciApp/vici-app/issues/1355)) ([b734483](https://github.com/ViciApp/vici-app/commit/b73448370643a5cc9509675827883b7f44aeb84a))
* **npm-deps-dev:** bump @icp-sdk/bindgen from 0.4.0 to 0.4.1 ([#1347](https://github.com/ViciApp/vici-app/issues/1347)) ([66340df](https://github.com/ViciApp/vici-app/commit/66340dfaf7aa27d37d0420dba0bf42a518a8b113))
* **npm-deps-dev:** bump @types/node from 26.2.0 to 26.6.5 ([#1370](https://github.com/ViciApp/vici-app/issues/1370)) ([377f617](https://github.com/ViciApp/vici-app/commit/377f617d85c789cb6f8426ec4376fba072617deb))
* **npm-deps-dev:** bump postcss from 8.5.26 to 8.5.31 ([#1371](https://github.com/ViciApp/vici-app/issues/1371)) ([4821402](https://github.com/ViciApp/vici-app/commit/482140270d8f0036665e8582b553663a24f7bd11))
* **npm-deps-dev:** bump postcss-safe-parser from 7.0.1 to 7.1.0 ([#1366](https://github.com/ViciApp/vici-app/issues/1366)) ([999c29a](https://github.com/ViciApp/vici-app/commit/999c29a6768a50170636cc1ae1bb7940c391dd8a))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 4 updates ([#1363](https://github.com/ViciApp/vici-app/issues/1363)) ([6dd8f0e](https://github.com/ViciApp/vici-app/commit/6dd8f0e607c9fa6a59d93748bc9dc68e60e7bfd4))
* **npm-deps:** bump @lucide/svelte from 1.31.0 to 1.47.0 ([#1312](https://github.com/ViciApp/vici-app/issues/1312)) ([f5c37f4](https://github.com/ViciApp/vici-app/commit/f5c37f494c211af058aeca41337cc87061849e5c))
* **npm-deps:** bump @sveltejs/acorn-typescript from 1.0.12 to 1.0.13 ([#1301](https://github.com/ViciApp/vici-app/issues/1301)) ([31ac282](https://github.com/ViciApp/vici-app/commit/31ac28218ea5cd0b654ca2292c18481894ae3351))
* **npm-deps:** bump esrap from 2.3.2 to 2.4.0 ([#1300](https://github.com/ViciApp/vici-app/issues/1300)) ([232b3de](https://github.com/ViciApp/vici-app/commit/232b3de7dbd9b6068f03e5cb91f73bdc9e01faf2))
* **npm-deps:** bump esrap from 2.3.7 to 2.4.0 ([#1368](https://github.com/ViciApp/vici-app/issues/1368)) ([f49a0a0](https://github.com/ViciApp/vici-app/commit/f49a0a068bbee2feb86c75b030502331114b7604))


### Build System

* **deps:** pin npm 11 via packageManager so Dependabot updates resolve ([#1361](https://github.com/ViciApp/vici-app/issues/1361)) ([47d2794](https://github.com/ViciApp/vici-app/commit/47d279486f3a94eaa1b904328099fc9172cb0da3))
* **deps:** pin npm 11.21.1 so Dependabot writes a valid lockfile ([#1372](https://github.com/ViciApp/vici-app/issues/1372)) ([173b305](https://github.com/ViciApp/vici-app/commit/173b30590e089a322c74a5cbc893ab50a6416961))


### Continuous Integration

* **officina:** require the conventional pull request title format ([#1335](https://github.com/ViciApp/vici-app/issues/1335)) ([550c09e](https://github.com/ViciApp/vici-app/commit/550c09ec31823b8e5b4cd1166ef848d75414c138))
* **web2:** build and smoke-test the vici.app image on pull requests ([#1339](https://github.com/ViciApp/vici-app/issues/1339)) ([a84369b](https://github.com/ViciApp/vici-app/commit/a84369b1654cef535c3246f8b9b5cea43d88b864))
* **web2:** run end-to-end tests against the web2 app and backend ([#1340](https://github.com/ViciApp/vici-app/issues/1340)) ([8ad05ff](https://github.com/ViciApp/vici-app/commit/8ad05ffd1c01c4ef8cfa29389d19be5dc2ee7603))

## [1.8.41](https://github.com/ViciApp/vici-app/compare/v1.8.40...v1.8.41) (2026-09-27)


### Features

* **backend:** beta access gate on web2 sign-in ([#1296](https://github.com/ViciApp/vici-app/issues/1296)) ([79e7cdc](https://github.com/ViciApp/vici-app/commit/79e7cdc25ba54dd24ad63d3a4113e382a3ca8da8))
* **web2:** account claim flow with signed principal handoff ([#1297](https://github.com/ViciApp/vici-app/issues/1297)) ([5460a07](https://github.com/ViciApp/vici-app/commit/5460a07f5c82ab7abfa3b1348bb91025a7e2dcc2))


### Bug Fixes

* **backend:** adopt imported provisional accounts on login and claim ([#1322](https://github.com/ViciApp/vici-app/issues/1322)) ([29161a5](https://github.com/ViciApp/vici-app/commit/29161a5df2e0d25227a4b105f1dc2dda2eaa11db))
* **web2:** run svelte-kit sync after copying sources in the web image ([#1327](https://github.com/ViciApp/vici-app/issues/1327)) ([a7b1104](https://github.com/ViciApp/vici-app/commit/a7b1104eaab1fdcd8e8cc326355460e11ab7e157))


### Miscellaneous Chores

* **backend-deps-dev:** bump @types/bun from 1.3.14 to 1.4.2 in /backend ([#1320](https://github.com/ViciApp/vici-app/issues/1320)) ([aa303c1](https://github.com/ViciApp/vici-app/commit/aa303c150b56391b46cb8739c933438b53978689))
* **backend-deps-dev:** bump @types/pg from 8.21.0 to 8.23.1 in /backend ([#1305](https://github.com/ViciApp/vici-app/issues/1305)) ([e2696af](https://github.com/ViciApp/vici-app/commit/e2696afe87754726c4a83ce54275e8ee702ee71d))
* **backend-deps:** bump @icp-sdk/auth from 5.0.0 to 10.0.1 in /backend ([#1326](https://github.com/ViciApp/vici-app/issues/1326)) ([3917fd1](https://github.com/ViciApp/vici-app/commit/3917fd1b8796ac443ffa59513c91e7ccaebec711))
* **backend-deps:** bump elysia from 1.4.29 to 1.4.30 in /backend ([#1314](https://github.com/ViciApp/vici-app/issues/1314)) ([2f310d1](https://github.com/ViciApp/vici-app/commit/2f310d191ee07290c96f6abd01588ee9d71e56c4))
* **backend-deps:** bump file-type from 22.0.2 to 22.1.1 in /backend ([#1319](https://github.com/ViciApp/vici-app/issues/1319)) ([2edfddb](https://github.com/ViciApp/vici-app/commit/2edfddbdf4d09d7222f30612bae78d2e2a94edd6))
* **backend-deps:** bump sharp from 0.35.3 to 0.35.4 in /backend ([#1315](https://github.com/ViciApp/vici-app/issues/1315)) ([ee9cc59](https://github.com/ViciApp/vici-app/commit/ee9cc594c786f7637f52e54387ec842a322498f1))
* **e2e:** Update Playwright E2E Snapshots ([#1303](https://github.com/ViciApp/vici-app/issues/1303)) ([3b2a7cf](https://github.com/ViciApp/vici-app/commit/3b2a7cf6cc929a83be0ba0265470b430718876ab))
* **npm-deps-dev:** bump @sveltejs/kit from 2.70.2 to 2.70.3 ([#1310](https://github.com/ViciApp/vici-app/issues/1310)) ([40f6968](https://github.com/ViciApp/vici-app/commit/40f6968fd69c2852f97009a649849bcbf6a967b4))
* **npm-deps-dev:** bump get-tsconfig from 4.14.2 to 4.14.3 ([#1311](https://github.com/ViciApp/vici-app/issues/1311)) ([0885308](https://github.com/ViciApp/vici-app/commit/0885308b83bcb8270535dec3abf841adb10cc76a))
* **npm-deps-dev:** bump js-yaml from 4.3.1 to 4.3.2 ([#1318](https://github.com/ViciApp/vici-app/issues/1318)) ([5c2d865](https://github.com/ViciApp/vici-app/commit/5c2d86538d4f0321f1f67ca01eac7172029d084b))
* **npm-deps-dev:** bump rolldown from 1.2.4 to 1.2.11 ([#1309](https://github.com/ViciApp/vici-app/issues/1309)) ([83b7bab](https://github.com/ViciApp/vici-app/commit/83b7bab279f3b1bf3be802233c76b8c715d338ac))
* **npm-deps-dev:** bump svelte-eslint-parser from 1.8.0 to 1.8.1 ([#1307](https://github.com/ViciApp/vici-app/issues/1307)) ([47c299a](https://github.com/ViciApp/vici-app/commit/47c299ab3ae4039b486489ac27d263af618f350d))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 4 updates ([#1325](https://github.com/ViciApp/vici-app/issues/1325)) ([1c8d936](https://github.com/ViciApp/vici-app/commit/1c8d9367631697faabba9bf9987847749fe3be89))
* **npm-deps:** bump devalue from 5.9.0 to 5.9.4 ([#1308](https://github.com/ViciApp/vici-app/issues/1308)) ([bdde857](https://github.com/ViciApp/vici-app/commit/bdde8573103b4f3e37af4df7226e351459944387))
* **seo:** add Google Search Console verification file for vici.app ([#1298](https://github.com/ViciApp/vici-app/issues/1298)) ([c0016d7](https://github.com/ViciApp/vici-app/commit/c0016d7cb36c13bbc92f89b77b9d11398944ac48))


### Continuous Integration

* **officina:** adopt the agent workshop for vici-app ([#1324](https://github.com/ViciApp/vici-app/issues/1324)) ([b89b516](https://github.com/ViciApp/vici-app/commit/b89b51625d8d40ab337ae8a21831f0724b536062))
* **web2:** build the vici.app image in web2 mode ([#1321](https://github.com/ViciApp/vici-app/issues/1321)) ([a64bd1f](https://github.com/ViciApp/vici-app/commit/a64bd1f927202b6878145603c4575eb77543ebb6))

## [1.8.40](https://github.com/ViciApp/vici-app/compare/v1.8.39...v1.8.40) (2026-08-20)


### Bug Fixes

* **backend:** pin scure btc-signer to the noble v1 line and guard crypto majors ([#1284](https://github.com/ViciApp/vici-app/issues/1284)) ([95b3631](https://github.com/ViciApp/vici-app/commit/95b363177a4e29bd8f7c8455bb02d21741e1ddd5))


### Miscellaneous Chores

* **npm-deps-dev:** bump @tailwindcss/postcss from 4.3.2 to 4.3.3 ([#1294](https://github.com/ViciApp/vici-app/issues/1294)) ([d131ad9](https://github.com/ViciApp/vici-app/commit/d131ad994d5bc41d5658e283d392bd6b3fed8475))
* **npm-deps-dev:** bump comment-parser from 1.4.7 to 1.4.8 ([#1291](https://github.com/ViciApp/vici-app/issues/1291)) ([607e16d](https://github.com/ViciApp/vici-app/commit/607e16dceb9225e7f827d0bdd6d1567a2c6d4e54))
* **npm-deps-dev:** bump esbuild from 0.28.1 to 0.28.2 ([#1289](https://github.com/ViciApp/vici-app/issues/1289)) ([108be66](https://github.com/ViciApp/vici-app/commit/108be66950164152790eaf2f7730f6647a060e0c))
* **npm-deps-dev:** bump flatted from 3.4.2 to 3.4.4 ([#1288](https://github.com/ViciApp/vici-app/issues/1288)) ([b6d8291](https://github.com/ViciApp/vici-app/commit/b6d8291dea6f4ed3bbd1af28dc3557bb5e27de82))
* **npm-deps-dev:** bump get-tsconfig from 4.14.0 to 4.14.3 ([#1286](https://github.com/ViciApp/vici-app/issues/1286)) ([613cac7](https://github.com/ViciApp/vici-app/commit/613cac76947678333ad2541809f368f87a9bff7a))
* **npm-deps-dev:** bump postcss-selector-parser from 7.1.4 to 7.1.5 ([#1290](https://github.com/ViciApp/vici-app/issues/1290)) ([282ff6b](https://github.com/ViciApp/vici-app/commit/282ff6b0445f4ae67cf516b9fea37f8601cf381b))
* **npm-deps-dev:** bump svelte from 5.56.8 to 5.56.9 ([#1292](https://github.com/ViciApp/vici-app/issues/1292)) ([8d5c7b2](https://github.com/ViciApp/vici-app/commit/8d5c7b26b2e758632216a0cad753b0d8f2f18e86))
* **npm-deps-dev:** bump svelte-check from 4.7.5 to 4.7.6 ([#1287](https://github.com/ViciApp/vici-app/issues/1287)) ([971bb82](https://github.com/ViciApp/vici-app/commit/971bb820b86cf7dcd030300317b6810ff512d734))
* **npm-deps:** bump @lucide/svelte from 1.24.0 to 1.31.0 ([#1293](https://github.com/ViciApp/vici-app/issues/1293)) ([31f7880](https://github.com/ViciApp/vici-app/commit/31f7880212a271f862c7294b49ecdd9cf5bc99cd))
* **npm-deps:** bump pvutils from 1.1.5 to 1.2.0 ([#1295](https://github.com/ViciApp/vici-app/issues/1295)) ([a55421e](https://github.com/ViciApp/vici-app/commit/a55421e9008ede44f74be3d28649944ce02ac23d))

## [1.8.39](https://github.com/ViciApp/vici-app/compare/v1.8.38...v1.8.39) (2026-08-20)


### Features

* **frontend:** web2 engine operations and custodial wallet behind the flag ([#1279](https://github.com/ViciApp/vici-app/issues/1279)) ([a864d70](https://github.com/ViciApp/vici-app/commit/a864d7021382a9502647f069e9abaa6a5b8a31b2))
* **frontend:** web2 leagues, battles, worlds and tournaments behind the flag ([#1280](https://github.com/ViciApp/vici-app/issues/1280)) ([f115fa5](https://github.com/ViciApp/vici-app/commit/f115fa5d9cac9c4123db45c870b9954fa26a8c48))
* **frontend:** web2 markets and public engine reads behind the flag ([#1274](https://github.com/ViciApp/vici-app/issues/1274)) ([dd8d774](https://github.com/ViciApp/vici-app/commit/dd8d774c419cde6ee7cbe05dcee389d29efb3ba5))
* **frontend:** web2 profiles, social and app-shell hydration behind the flag ([#1271](https://github.com/ViciApp/vici-app/issues/1271)) ([b3ff690](https://github.com/ViciApp/vici-app/commit/b3ff6908689b87a6545a1ed30d6d02198b63a0cf))
* **frontend:** web2 vxp, referrals, school and account lifecycle behind the flag ([#1283](https://github.com/ViciApp/vici-app/issues/1283)) ([4d31216](https://github.com/ViciApp/vici-app/commit/4d31216d9ea4f55d17ad39b44d9f84897d1d1a88))


### Bug Fixes

* **backend:** keep email off public profile shapes ([#1272](https://github.com/ViciApp/vici-app/issues/1272)) ([16394ed](https://github.com/ViciApp/vici-app/commit/16394edf836ff65d81bed8470723b8dabf60b8e7))
* **leagues:** clear league cover imageUrl when removing the image ([#1282](https://github.com/ViciApp/vici-app/issues/1282)) ([ceee562](https://github.com/ViciApp/vici-app/commit/ceee562f02e6dd2468a757263f54a7ff4026c0dc))
* **legal:** publish the appointed EU/UK GDPR representative (Art. 27) ([#842](https://github.com/ViciApp/vici-app/issues/842)) ([1b53cb1](https://github.com/ViciApp/vici-app/commit/1b53cb1ccf01e52f5503d0ed1b3cb599a15e76c4))


### Miscellaneous Chores

* **backend-deps:** bump @scure/btc-signer from 1.8.1 to 2.3.0 in /backend ([#1254](https://github.com/ViciApp/vici-app/issues/1254)) ([b04b8f5](https://github.com/ViciApp/vici-app/commit/b04b8f518820ca7e9902ac95e5815f92d9ceb734))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 4 updates ([#1277](https://github.com/ViciApp/vici-app/issues/1277)) ([a4be491](https://github.com/ViciApp/vici-app/commit/a4be49158f91eea73c92d27bc01eed1a4a37f3f0))


### Continuous Integration

* **merge-queue:** trigger every PR-gated workflow on merge_group ([#1278](https://github.com/ViciApp/vici-app/issues/1278)) ([e243c49](https://github.com/ViciApp/vici-app/commit/e243c49c5fab4ec7cebf6df25012022e3e5e251b))

## [1.8.38](https://github.com/ViciApp/vici-app/compare/v1.8.37...v1.8.38) (2026-08-20)


### Features

* **frontend:** web2 auth path behind the backend-mode flag ([#1269](https://github.com/ViciApp/vici-app/issues/1269)) ([f22c72b](https://github.com/ViciApp/vici-app/commit/f22c72b1793ec2485e45c707c27bfa9d0fdcfd82))


### Bug Fixes

* **backend:** align affiliations import conflict target with the tightened primary key ([#1246](https://github.com/ViciApp/vici-app/issues/1246)) ([d710f1b](https://github.com/ViciApp/vici-app/commit/d710f1b9f215c85c5b5044e16662015c86a4a925))
* **backend:** regenerate bun.lock for the sharp 0.35.3 bump ([#1245](https://github.com/ViciApp/vici-app/issues/1245)) ([d2838c7](https://github.com/ViciApp/vici-app/commit/d2838c7a560841befe94fc317e06dd8087319d2b))
* **ci:** create the e2e snapshot PR with the release bot token ([#1268](https://github.com/ViciApp/vici-app/issues/1268)) ([179d765](https://github.com/ViciApp/vici-app/commit/179d765e798325c835fe119dc17d848357ac8e2b))
* **ci:** create the icdc-core sync PR with the release bot token ([#1261](https://github.com/ViciApp/vici-app/issues/1261)) ([db85174](https://github.com/ViciApp/vici-app/commit/db85174bdf9f46d1804a2419c378dbaf6ff8ebaf))
* **ci:** mint the app token the format job commits with ([#1248](https://github.com/ViciApp/vici-app/issues/1248)) ([4dc92d1](https://github.com/ViciApp/vici-app/commit/4dc92d1059da337e07344b4d0ff904d7f7fc0515))


### Documentation

* **ci:** keep the reason the lockfile job needs an app token ([#1273](https://github.com/ViciApp/vici-app/issues/1273)) ([2071577](https://github.com/ViciApp/vici-app/commit/2071577d3f6ea23298afb43fb29dbb7816fb3651))


### Miscellaneous Chores

* **ci:** read the bot app id from a repository variable ([#1270](https://github.com/ViciApp/vici-app/issues/1270)) ([6fa55b6](https://github.com/ViciApp/vici-app/commit/6fa55b64d2245180b5e4d8bfa1c320e79764dfc7))
* **deps:** bump sharp from 0.34.5 to 0.35.3 in /backend in the npm_and_yarn group across 1 directory ([#1242](https://github.com/ViciApp/vici-app/issues/1242)) ([7c182f9](https://github.com/ViciApp/vici-app/commit/7c182f9bdb362ea090854aed02099452c3baa886))
* **github-actions:** bump junobuild/juno-action from 0.7.5.pre.full to 0.7.5 ([#1250](https://github.com/ViciApp/vici-app/issues/1250)) ([23917aa](https://github.com/ViciApp/vici-app/commit/23917aaa48514ced8e79cf793f517cd8fec78c90))
* **npm-deps-dev:** bump @sveltejs/vite-plugin-svelte from 7.2.0 to 7.3.0 ([#1260](https://github.com/ViciApp/vici-app/issues/1260)) ([9716e2b](https://github.com/ViciApp/vici-app/commit/9716e2b737f1466664931554bb7c93468ac42036))
* **npm-deps-dev:** bump @tailwindcss/vite from 4.3.2 to 4.3.3 ([#1266](https://github.com/ViciApp/vici-app/issues/1266)) ([8015e5b](https://github.com/ViciApp/vici-app/commit/8015e5b3177fed4208cef57850703a475441a1b7))
* **npm-deps-dev:** bump @types/node from 26.1.1 to 26.2.0 ([#1263](https://github.com/ViciApp/vici-app/issues/1263)) ([da2c5f6](https://github.com/ViciApp/vici-app/commit/da2c5f63be5415782bb8ab31a75dc49a61d1215b))
* **npm-deps-dev:** bump tailwindcss from 4.3.2 to 4.3.3 ([#1267](https://github.com/ViciApp/vici-app/issues/1267)) ([525c4c3](https://github.com/ViciApp/vici-app/commit/525c4c3afc31fa8bafd34b61d5c141aa9c2d2d0c))
* **npm-deps-dev:** bump tsx from 4.23.1 to 4.23.12 ([#1265](https://github.com/ViciApp/vici-app/issues/1265)) ([c0bf443](https://github.com/ViciApp/vici-app/commit/c0bf44310132077abfe49a247e0c0b0b335689c1))
* **npm-deps-dev:** bump vite from 8.1.3 to 8.2.1 ([#1257](https://github.com/ViciApp/vici-app/issues/1257)) ([43083f0](https://github.com/ViciApp/vici-app/commit/43083f03af0aa8355f8d820b469593a0381e0410))
* **npm-deps:** bump @icp-sdk/signer from 5.4.0 to 5.6.2 ([#1264](https://github.com/ViciApp/vici-app/issues/1264)) ([94b83fc](https://github.com/ViciApp/vici-app/commit/94b83fca71dd985adbf385b5dd7434aef015c7f5))
* **npm-deps:** bump acorn from 8.17.0 to 8.18.0 ([#1262](https://github.com/ViciApp/vici-app/issues/1262)) ([5c60d64](https://github.com/ViciApp/vici-app/commit/5c60d6490b9153a7719ad84a196d7af0a86585b0))
* **npm-deps:** bump esrap from 2.2.13 to 2.3.5 ([#1259](https://github.com/ViciApp/vici-app/issues/1259)) ([7d2eef3](https://github.com/ViciApp/vici-app/commit/7d2eef3eeb0deb1b23d81f74d7e862a582421a02))


### Continuous Integration

* **backend-deps:** regenerate bun.lock on backend dependabot PRs ([#1247](https://github.com/ViciApp/vici-app/issues/1247)) ([6f6e06a](https://github.com/ViciApp/vici-app/commit/6f6e06a2886443ac4abcd74b834459eda7723596))
* **checks:** revert the dependabot mint skip from [#1275](https://github.com/ViciApp/vici-app/issues/1275) ([#1276](https://github.com/ViciApp/vici-app/issues/1276)) ([a69a561](https://github.com/ViciApp/vici-app/commit/a69a56192323a40b73b5cbe25e1919b4d9c4caa3))
* **checks:** skip app-token mint on dependabot runs ([#1275](https://github.com/ViciApp/vici-app/issues/1275)) ([45eebd6](https://github.com/ViciApp/vici-app/commit/45eebd6a17daa2004a58935e257bb3c9377b382f))

## [1.8.37](https://github.com/ViciApp/vici-app/compare/v1.8.36...v1.8.37) (2026-08-19)


### Features

* **backend:** auth service with sessions, email OTP, Google and env-gated Apple ([#1225](https://github.com/ViciApp/vici-app/issues/1225)) ([164b34a](https://github.com/ViciApp/vici-app/commit/164b34aa51e681ee16c589dbd7f3bafba6b6af55))
* **backend:** leagues, battles, worlds and tournaments port ([#1232](https://github.com/ViciApp/vici-app/issues/1232)) ([37b662a](https://github.com/ViciApp/vici-app/commit/37b662a216180cea7c98226614b6de6fbbaec04f))
* **backend:** market metadata, translations, tags and analytics port ([#1229](https://github.com/ViciApp/vici-app/issues/1229)) ([1a14a9c](https://github.com/ViciApp/vici-app/commit/1a14a9c826253416038e6df34287e2e85dac863d))
* **backend:** multi-chain custody service and on-chain engine bridge ([#1226](https://github.com/ViciApp/vici-app/issues/1226)) ([4cf50cf](https://github.com/ViciApp/vici-app/commit/4cf50cf27a410ae537bc514cbba8457b1b65a30e))
* **backend:** profiles, social graph, leaderboards and activity port ([#1227](https://github.com/ViciApp/vici-app/issues/1227)) ([48962a5](https://github.com/ViciApp/vici-app/commit/48962a5a64aad2b82481bd71411ce6d33e95807e))
* **backend:** referrals, school verification, account lifecycle and admin port ([#1233](https://github.com/ViciApp/vici-app/issues/1233)) ([f174044](https://github.com/ViciApp/vici-app/commit/f1740442e3cb79c0ff6c9388c3a63189d68ba868))
* **backend:** satellite ETL, principal mapping and parity tooling ([#1234](https://github.com/ViciApp/vici-app/issues/1234)) ([bbda75d](https://github.com/ViciApp/vici-app/commit/bbda75df0c5a0d217dd260e52f8eeece5d56994a))
* **backend:** VXP economy, treasury payouts and worker job loop ([#1231](https://github.com/ViciApp/vici-app/issues/1231)) ([2b94603](https://github.com/ViciApp/vici-app/commit/2b9460357c9507e419264b843b4e593c50cb6041))
* **backend:** web2 backend scaffold, local stack and CI ([#1223](https://github.com/ViciApp/vici-app/issues/1223)) ([7deae44](https://github.com/ViciApp/vici-app/commit/7deae44608d3f230e57fd55f8981fe71251dcc5d))
* **frontend:** web2 backend mode seam and typed API client ([#1235](https://github.com/ViciApp/vici-app/issues/1235)) ([88070b8](https://github.com/ViciApp/vici-app/commit/88070b8012ec857bae3758e9b81b827aba4f23a1))


### Tests

* **backend:** drift tests for constants mirrored across stacks ([#1240](https://github.com/ViciApp/vici-app/issues/1240)) ([631325a](https://github.com/ViciApp/vici-app/commit/631325a491dcae08895e93c7d4a1b43e5a652dcd))
* **backend:** make analytics pagination test self-contained ([#1241](https://github.com/ViciApp/vici-app/issues/1241)) ([43faf4e](https://github.com/ViciApp/vici-app/commit/43faf4e656394aad1763f44077e6d088fe80724d))

## [1.8.36](https://github.com/ViciApp/vici-app/compare/v1.8.35...v1.8.36) (2026-08-19)


### Miscellaneous Chores

* **github-actions:** bump actions/create-github-app-token from 2.2.2 to 3.2.0 ([#1222](https://github.com/ViciApp/vici-app/issues/1222)) ([a527ef5](https://github.com/ViciApp/vici-app/commit/a527ef5d7791a44356792912ce28516688820f73))
* **github-actions:** bump dorny/paths-filter from 4.0.2 to 4.0.3 ([#1209](https://github.com/ViciApp/vici-app/issues/1209)) ([53e8aed](https://github.com/ViciApp/vici-app/commit/53e8aed48a5899c50d9a88e2a390ce3fee2d1513))
* **npm-deps-dev:** bump @eslint-community/eslint-utils from 4.9.1 to 4.10.1 ([#1217](https://github.com/ViciApp/vici-app/issues/1217)) ([1bbfa52](https://github.com/ViciApp/vici-app/commit/1bbfa52f20ca3782ade13c2e1225dc6155bc529f))
* **npm-deps-dev:** bump @sveltejs/kit from 2.70.1 to 2.70.2 ([#1214](https://github.com/ViciApp/vici-app/issues/1214)) ([c706a5c](https://github.com/ViciApp/vici-app/commit/c706a5caf2922769eb0606bf1ad9eecb8eec1bd0))
* **npm-deps-dev:** bump @vitest/eslint-plugin from 1.6.23 to 1.6.27 ([#1210](https://github.com/ViciApp/vici-app/issues/1210)) ([2cf4251](https://github.com/ViciApp/vici-app/commit/2cf425112d3b9d668dd9b8df362689c88c458561))
* **npm-deps-dev:** bump prettier from 3.9.5 to 3.9.6 ([#1211](https://github.com/ViciApp/vici-app/issues/1211)) ([bd002ea](https://github.com/ViciApp/vici-app/commit/bd002ea5177cfb38e9259608c5dcf3e31edfec26))
* **npm-deps-dev:** bump svelte from 5.56.6 to 5.56.8 ([#1216](https://github.com/ViciApp/vici-app/issues/1216)) ([5b1148a](https://github.com/ViciApp/vici-app/commit/5b1148a4b59b3dd29bf72437366ff2f1893543b4))
* **npm-deps-dev:** bump svelte-check from 4.7.3 to 4.7.5 ([#1215](https://github.com/ViciApp/vici-app/issues/1215)) ([4deef45](https://github.com/ViciApp/vici-app/commit/4deef458ed73542c33674cfcb04cf8ff2ab33f50))
* **npm-deps:** bump @sveltejs/acorn-typescript from 1.0.11 to 1.0.13 ([#1213](https://github.com/ViciApp/vici-app/issues/1213)) ([fd0f670](https://github.com/ViciApp/vici-app/commit/fd0f670232a847cf5e1adb57ef3a467a82d55aa2))
* **npm-deps:** bump nanoid from 6.0.0 to 6.0.1 ([#1218](https://github.com/ViciApp/vici-app/issues/1218)) ([5e064e2](https://github.com/ViciApp/vici-app/commit/5e064e21c0061c360faaa948da3ab92d4fb67746))
* **npm-deps:** bump ws from 8.21.0 to 8.21.3 ([#1219](https://github.com/ViciApp/vici-app/issues/1219)) ([cdca20d](https://github.com/ViciApp/vici-app/commit/cdca20da32168ded9af101fa85734c4d2ab648f3))
* **satellite:** remove the one-shot migrateProfileEmails endpoint ([#1238](https://github.com/ViciApp/vici-app/issues/1238)) ([469cf06](https://github.com/ViciApp/vici-app/commit/469cf06d90d85f7f8a47e24dddd0f66db8268fe0))

## [1.8.35](https://github.com/ViciApp/vici-app/compare/v1.8.34...v1.8.35) (2026-08-19)


### Bug Fixes

* **ci:** repoint juno-action -full pins at the real v0.7.5-full SHA ([#1228](https://github.com/ViciApp/vici-app/issues/1228)) ([49f0bff](https://github.com/ViciApp/vici-app/commit/49f0bff674a1ad302158657251ffaecddcb240d8))
* **satellite:** keyset-paginate migrateProfileEmails ([#1230](https://github.com/ViciApp/vici-app/issues/1230)) ([8393dc9](https://github.com/ViciApp/vici-app/commit/8393dc9bd17d296432b556ffa76b747dd3d08495))

## [1.8.34](https://github.com/ViciApp/vici-app/compare/v1.8.33...v1.8.34) (2026-08-17)


### Features

* **satellite:** admin-gated auth-identity export (principal ⇄ sign-in identity) ([#1208](https://github.com/ViciApp/vici-app/issues/1208)) ([643463f](https://github.com/ViciApp/vici-app/commit/643463ffb727191fdd36eb8435e0b212c7f0b7b3))


### Bug Fixes

* **privacy:** move account email off the public profiles doc into profile_private ([#1224](https://github.com/ViciApp/vici-app/issues/1224)) ([cedd3b3](https://github.com/ViciApp/vici-app/commit/cedd3b3d818c3b36cf0dfb165ef35f5a5ef060ff))


### Miscellaneous Chores

* **repo:** point repo links at the ViciApp org ([#1220](https://github.com/ViciApp/vici-app/issues/1220)) ([bbaca0d](https://github.com/ViciApp/vici-app/commit/bbaca0d28ff77d82e9dd91e144d0a3aca507df62))

## [1.8.33](https://github.com/AntonioVentilii/vici-app/compare/v1.8.32...v1.8.33) (2026-08-11)


### Documentation

* **seo:** correct the volume-deferral premise; record why it stays out ([#1193](https://github.com/AntonioVentilii/vici-app/issues/1193)) ([f17da16](https://github.com/AntonioVentilii/vici-app/commit/f17da16ceaddd191a185a713ae983238427055fc))


### Miscellaneous Chores

* **npm-deps-dev:** bump brace-expansion from 1.1.16 to 1.1.18 ([#1196](https://github.com/AntonioVentilii/vici-app/issues/1196)) ([db1cbd2](https://github.com/AntonioVentilii/vici-app/commit/db1cbd210f51dee4dbb47f9d69b17c9d73105cb0))
* **npm-deps-dev:** bump js-yaml from 4.3.0 to 4.3.1 ([#1195](https://github.com/AntonioVentilii/vici-app/issues/1195)) ([0ad03d0](https://github.com/AntonioVentilii/vici-app/commit/0ad03d029015fbfe69675330656a85d91ea3c534))
* **npm-deps-dev:** bump postcss from 8.5.18 to 8.5.26 ([#1207](https://github.com/AntonioVentilii/vici-app/issues/1207)) ([7a4baa1](https://github.com/AntonioVentilii/vici-app/commit/7a4baa19a0da3e00a68998d7de54581394734040))
* **npm-deps-dev:** bump prettier-plugin-tailwindcss from 0.8.0 to 0.8.1 ([#1199](https://github.com/AntonioVentilii/vici-app/issues/1199)) ([1c0f239](https://github.com/AntonioVentilii/vici-app/commit/1c0f239a5b403025e3ebed44eb63aacaad98971e))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 4 updates ([#1203](https://github.com/AntonioVentilii/vici-app/issues/1203)) ([bbd208a](https://github.com/AntonioVentilii/vici-app/commit/bbd208a4a68e675a7ddfe5edab0512ed0e2c1e06))
* **npm-deps:** bump devalue from 5.8.1 to 5.9.0 ([#1198](https://github.com/AntonioVentilii/vici-app/issues/1198)) ([e68a95f](https://github.com/AntonioVentilii/vici-app/commit/e68a95f67fd1a3c0eb864598927636276cf285d9))
* **npm-deps:** bump idb-keyval from 6.2.5 to 6.3.0 ([#1197](https://github.com/AntonioVentilii/vici-app/issues/1197)) ([23c81a9](https://github.com/AntonioVentilii/vici-app/commit/23c81a905faad379b052628dafc586b8b27a087b))

## [1.8.32](https://github.com/AntonioVentilii/vici-app/compare/v1.8.31...v1.8.32) (2026-08-10)


### Bug Fixes

* **e2e:** make onboarding reset deterministic by awaiting login stats sync ([#1169](https://github.com/AntonioVentilii/vici-app/issues/1169)) ([d45c4c3](https://github.com/AntonioVentilii/vici-app/commit/d45c4c3e70861d0180fc60045b092391f5e65c47))


### Tests

* **e2e:** stabilize the drifting signed-in snapshots ([#1205](https://github.com/AntonioVentilii/vici-app/issues/1205)) ([e030bc6](https://github.com/AntonioVentilii/vici-app/commit/e030bc6b2c2ddf3964d684136aee58c71292c194))

## [1.8.31](https://github.com/AntonioVentilii/vici-app/compare/v1.8.30...v1.8.31) (2026-07-27)


### Bug Fixes

* **seo:** gate SEO asset visibility on start_ns, not deleted deck files ([#1192](https://github.com/AntonioVentilii/vici-app/issues/1192)) ([63475f4](https://github.com/AntonioVentilii/vici-app/commit/63475f45de52e514717adacd98bd14d53ab635f1))


### Miscellaneous Chores

* **github-actions:** bump actions/checkout from 7.0.0 to 7.0.1 ([#1178](https://github.com/AntonioVentilii/vici-app/issues/1178)) ([2426554](https://github.com/AntonioVentilii/vici-app/commit/242655472381375bdd2bc284841d4de05ec58d78))
* **github-actions:** bump junobuild/juno-action from 0.7.5.pre.full to 0.7.5 ([#1175](https://github.com/AntonioVentilii/vici-app/issues/1175)) ([e9e4619](https://github.com/AntonioVentilii/vici-app/commit/e9e4619a2a5542a9260a3825ce6576b4508d6f28))
* **npm-deps-dev:** bump @eslint/eslintrc from 3.3.5 to 3.3.6 ([#1182](https://github.com/AntonioVentilii/vici-app/issues/1182)) ([7b97ba5](https://github.com/AntonioVentilii/vici-app/commit/7b97ba5801aa5abdc92cba8582ed3a28c4514814))
* **npm-deps-dev:** bump @sveltejs/kit from 2.69.2 to 2.70.1 ([#1183](https://github.com/AntonioVentilii/vici-app/issues/1183)) ([f4314c1](https://github.com/AntonioVentilii/vici-app/commit/f4314c1ebca704ba0f44c15f86930add875663fa))
* **npm-deps-dev:** bump obug from 2.1.3 to 2.1.4 ([#1185](https://github.com/AntonioVentilii/vici-app/issues/1185)) ([7056675](https://github.com/AntonioVentilii/vici-app/commit/705667550bbbe206b7cc4d165392bcd2993c5141))
* **npm-deps-dev:** bump svelte from 5.56.4 to 5.56.6 ([#1180](https://github.com/AntonioVentilii/vici-app/issues/1180)) ([e86ef0c](https://github.com/AntonioVentilii/vici-app/commit/e86ef0ca8c189b5649cbe199fec811ac80cf90fc))
* **npm-deps-dev:** bump svelte-check from 4.7.1 to 4.7.3 ([#1184](https://github.com/AntonioVentilii/vici-app/issues/1184)) ([4ae9f39](https://github.com/AntonioVentilii/vici-app/commit/4ae9f398c4987fbc27007ee5c7df3c9474e6a05f))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 2 updates ([#1190](https://github.com/AntonioVentilii/vici-app/issues/1190)) ([de84e13](https://github.com/AntonioVentilii/vici-app/commit/de84e13ec94e31ec728460c274807dcabeca4730))
* **npm-deps-dev:** bump tsx from 4.23.0 to 4.23.1 ([#1181](https://github.com/AntonioVentilii/vici-app/issues/1181)) ([ce3c86d](https://github.com/AntonioVentilii/vici-app/commit/ce3c86db3024dac18590174503ea63f4946ca5b0))
* **npm-deps:** bump nanoid from 5.1.16 to 6.0.0 ([#1187](https://github.com/AntonioVentilii/vici-app/issues/1187)) ([a2bcdea](https://github.com/AntonioVentilii/vici-app/commit/a2bcdea6765c3ed79701d973b84801eb0096d975))

## [1.8.30](https://github.com/AntonioVentilii/vici-app/compare/v1.8.29...v1.8.30) (2026-07-26)


### Bug Fixes

* **markets:** generalize scheduled reveal beyond WC + start_ns in deploy-markets ([#1188](https://github.com/AntonioVentilii/vici-app/issues/1188)) ([e11aa0b](https://github.com/AntonioVentilii/vici-app/commit/e11aa0bfff49e1af59c1212889e2329d8280c6c2))

## [1.8.29](https://github.com/AntonioVentilii/vici-app/compare/v1.8.28...v1.8.29) (2026-07-22)


### Bug Fixes

* **ci:** restore junobuild/juno-action -full variant (Dependabot dropped the toolchain) ([#1174](https://github.com/AntonioVentilii/vici-app/issues/1174)) ([1a57721](https://github.com/AntonioVentilii/vici-app/commit/1a57721530fcbad68bbfb5f5759ea69d2c652747))


### Miscellaneous Chores

* **icdc-core:** sync bindings and bump version to v0.1.6 ([#1172](https://github.com/AntonioVentilii/vici-app/issues/1172)) ([6148137](https://github.com/AntonioVentilii/vici-app/commit/61481372743a012dc84c2fbb2d85027f11d8c610))


### Continuous Integration

* **icdc-core:** weekly workflow to bump version and regenerate bindings ([#1170](https://github.com/AntonioVentilii/vici-app/issues/1170)) ([64517ea](https://github.com/AntonioVentilii/vici-app/commit/64517eaf63dde2790c7c5d2bdae76ce92340708d))

## [1.8.28](https://github.com/AntonioVentilii/vici-app/compare/v1.8.27...v1.8.28) (2026-07-22)


### Bug Fixes

* **admin:** source resolution outcomes from clearing and sort history by settlement time ([#1165](https://github.com/AntonioVentilii/vici-app/issues/1165)) ([5eacaa0](https://github.com/AntonioVentilii/vici-app/commit/5eacaa05547c1d8d5048660505a5eb866d0665d2))
* **flow:** hold the away recap until market titles resolve instead of flashing Unknown Market ([#1166](https://github.com/AntonioVentilii/vici-app/issues/1166)) ([5e54227](https://github.com/AntonioVentilii/vici-app/commit/5e54227f698855b046e5854aa10b8ffacc0c1f34))

## [1.8.27](https://github.com/AntonioVentilii/vici-app/compare/v1.8.26...v1.8.27) (2026-07-20)


### Features

* **seo:** turn resolved market pages into answer pages ([#1156](https://github.com/AntonioVentilii/vici-app/issues/1156)) ([b390ae4](https://github.com/AntonioVentilii/vici-app/commit/b390ae410557f49d2a49eb507adccec88e2cacb2))


### Bug Fixes

* **arena:** localize friends digest standout call title ([#1157](https://github.com/AntonioVentilii/vici-app/issues/1157)) ([8894857](https://github.com/AntonioVentilii/vici-app/commit/88948571335f36fe170a38f995783fca06ce496b))
* **onboarding:** retry league invite auto-join on transient drain failure ([#1159](https://github.com/AntonioVentilii/vici-app/issues/1159)) ([8bf5edc](https://github.com/AntonioVentilii/vici-app/commit/8bf5edc10ceec05740149716ac681acf5305c33c))
* **onboarding:** surface league invite drain failures to the user ([#1160](https://github.com/AntonioVentilii/vici-app/issues/1160)) ([677da1f](https://github.com/AntonioVentilii/vici-app/commit/677da1fa410b25b3f97bf6f519828c88d61ed738))
* **profile:** translate oracle record market title ([#1158](https://github.com/AntonioVentilii/vici-app/issues/1158)) ([f0ae137](https://github.com/AntonioVentilii/vici-app/commit/f0ae1374dba8841af6783d4dac79e35ddcaa1037))


### Performance Improvements

* **fonts:** drop the Google Fonts stylesheet in favor of the self-hosted faces ([#1164](https://github.com/AntonioVentilii/vici-app/issues/1164)) ([3ebdf1e](https://github.com/AntonioVentilii/vici-app/commit/3ebdf1ea691724cc91af6786b720212f94881ee9))
* **i18n:** load locale catalogs on demand instead of bundling all locales ([#1161](https://github.com/AntonioVentilii/vici-app/issues/1161)) ([5883dda](https://github.com/AntonioVentilii/vici-app/commit/5883dda890f4a99e772350aa22c66e6a61e81037))
* **league:** fast-path signed-out invitees to signup before the auth handshake ([#1162](https://github.com/AntonioVentilii/vici-app/issues/1162)) ([9a15aa8](https://github.com/AntonioVentilii/vici-app/commit/9a15aa80d849dd418aafdffed90f3df7b1c544ff))


### Miscellaneous Chores

* **npm-deps-dev:** bump @sveltejs/kit from 2.68.0 to 2.69.2 ([#1144](https://github.com/AntonioVentilii/vici-app/issues/1144)) ([f38c9f3](https://github.com/AntonioVentilii/vici-app/commit/f38c9f3e96c70c053aed54f5fbd99d94cd5b541c))
* **npm-deps-dev:** bump @sveltejs/vite-plugin-svelte from 7.1.2 to 7.2.0 ([#1149](https://github.com/AntonioVentilii/vici-app/issues/1149)) ([d41b7e9](https://github.com/AntonioVentilii/vici-app/commit/d41b7e95002341e13679c5f1699fccc01a59c0da))
* **npm-deps-dev:** bump @types/node from 26.0.1 to 26.1.1 ([#1151](https://github.com/AntonioVentilii/vici-app/issues/1151)) ([13a4101](https://github.com/AntonioVentilii/vici-app/commit/13a41010505c624210852f3df3bb677d8cf008c6))
* **npm-deps-dev:** bump picomatch from 4.0.4 to 4.0.5 ([#1148](https://github.com/AntonioVentilii/vici-app/issues/1148)) ([9ff71f0](https://github.com/AntonioVentilii/vici-app/commit/9ff71f0c834e21c5c0087e35cdf3bfb2415d72bd))
* **npm-deps-dev:** bump set-cookie-parser from 3.1.1 to 3.1.2 ([#1145](https://github.com/AntonioVentilii/vici-app/issues/1145)) ([2ad001b](https://github.com/AntonioVentilii/vici-app/commit/2ad001bf574785c1e0606331b58523630aeebb9b))
* **npm-deps-dev:** bump the lint-kit group across 1 directory with 2 updates ([#1143](https://github.com/AntonioVentilii/vici-app/issues/1143)) ([e296ca2](https://github.com/AntonioVentilii/vici-app/commit/e296ca236296c9195f4fbe8294c9c49d17610a46))
* **npm-deps:** bump @lucide/svelte from 1.23.0 to 1.24.0 ([#1147](https://github.com/AntonioVentilii/vici-app/issues/1147)) ([f05fcb8](https://github.com/AntonioVentilii/vici-app/commit/f05fcb8d9b4fc931e2a55aca51c25e6d2cbfc760))
* **npm-deps:** bump @sveltejs/acorn-typescript from 1.0.10 to 1.0.11 ([#1150](https://github.com/AntonioVentilii/vici-app/issues/1150)) ([4a9a4d7](https://github.com/AntonioVentilii/vici-app/commit/4a9a4d7e33932cde66938be2471d949c98461a8b))

## [1.8.26](https://github.com/AntonioVentilii/vici-app/compare/v1.8.25...v1.8.26) (2026-07-19)


### Features

* **wc:** add Final market deck with 7-locale translations ([#1154](https://github.com/AntonioVentilii/vici-app/issues/1154)) ([821abbd](https://github.com/AntonioVentilii/vici-app/commit/821abbd23bdadcbecf0404601748f790ee7c1d25))
* **wc:** schedule Final market releases ([#1153](https://github.com/AntonioVentilii/vici-app/issues/1153)) ([7d813b5](https://github.com/AntonioVentilii/vici-app/commit/7d813b588661aac86fd867561a751893e06e14ad))


### Miscellaneous Chores

* **github-actions:** bump dorny/paths-filter from 4.0.1 to 4.0.2 ([#1120](https://github.com/AntonioVentilii/vici-app/issues/1120)) ([0baaa39](https://github.com/AntonioVentilii/vici-app/commit/0baaa39bd718535840e01cb07aa654508a471284))

## [1.8.25](https://github.com/AntonioVentilii/vici-app/compare/v1.8.24...v1.8.25) (2026-07-15)


### Features

* **seo:** structured data, live-odds snippets & World Cup topic page ([#1136](https://github.com/AntonioVentilii/vici-app/issues/1136)) ([89e74b9](https://github.com/AntonioVentilii/vici-app/commit/89e74b91d59588bf4724c503e65ce757f0c614d4))


### Tests

* **e2e:** stop onboarding reset from being resurrected by the sign-out nav ([#1139](https://github.com/AntonioVentilii/vici-app/issues/1139)) ([5207d2b](https://github.com/AntonioVentilii/vici-app/commit/5207d2b8de19ae22917c06f67ae3276d55f8b5f6))

## [1.8.24](https://github.com/AntonioVentilii/vici-app/compare/v1.8.23...v1.8.24) (2026-07-15)


### Bug Fixes

* **i18n:** translate market title on remaining detail-page + card surfaces ([#1137](https://github.com/AntonioVentilii/vici-app/issues/1137)) ([4a3111d](https://github.com/AntonioVentilii/vici-app/commit/4a3111dc4f836597af35009163c2fd05024a2bba))

## [1.8.23](https://github.com/AntonioVentilii/vici-app/compare/v1.8.22...v1.8.23) (2026-07-13)


### Bug Fixes

* **wc:** reveal France·Spain SF markets on 07-13 ([#1134](https://github.com/AntonioVentilii/vici-app/issues/1134)) ([1a2097b](https://github.com/AntonioVentilii/vici-app/commit/1a2097b8fa6de76e9e12e58ff23ba377d13ed4b7))

## [1.8.22](https://github.com/AntonioVentilii/vici-app/compare/v1.8.21...v1.8.22) (2026-07-13)


### Features

* **wc:** add SF market deck with 7-locale translations ([#1131](https://github.com/AntonioVentilii/vici-app/issues/1131)) ([679bd12](https://github.com/AntonioVentilii/vici-app/commit/679bd126f6ada703729a73366e15bb09b18b00dc))
* **wc:** schedule SF market releases ([#1132](https://github.com/AntonioVentilii/vici-app/issues/1132)) ([803ad0b](https://github.com/AntonioVentilii/vici-app/commit/803ad0bec3096ac95c58b795fb7da39bec617df6))


### Miscellaneous Chores

* **github-actions:** bump junobuild/juno-action from 0.7.5.pre.full to 0.7.5 ([#1119](https://github.com/AntonioVentilii/vici-app/issues/1119)) ([923f70f](https://github.com/AntonioVentilii/vici-app/commit/923f70fd474ba7dbd8bdd8c9f272816139ded739))
* **npm-deps-dev:** bump @tailwindcss/postcss from 4.3.1 to 4.3.2 ([#1129](https://github.com/AntonioVentilii/vici-app/issues/1129)) ([b73bf6b](https://github.com/AntonioVentilii/vici-app/commit/b73bf6b7f4782c9150731361b3a5df5798074cd4))
* **npm-deps-dev:** bump @tailwindcss/vite from 4.3.1 to 4.3.2 ([#1125](https://github.com/AntonioVentilii/vici-app/issues/1125)) ([077f3f3](https://github.com/AntonioVentilii/vici-app/commit/077f3f316a01ef2e929229d19a1bc93ef7438a59))
* **npm-deps-dev:** bump @vitest/eslint-plugin from 1.6.20 to 1.6.23 ([#1123](https://github.com/AntonioVentilii/vici-app/issues/1123)) ([d7ac68c](https://github.com/AntonioVentilii/vici-app/commit/d7ac68cb6e5f896227ee5b06de526dde5233217a))
* **npm-deps-dev:** bump brace-expansion from 1.1.15 to 1.1.16 ([#1124](https://github.com/AntonioVentilii/vici-app/issues/1124)) ([40e6b7d](https://github.com/AntonioVentilii/vici-app/commit/40e6b7d91a5980d918fe010a7fc2c2bb9ddadb78))
* **npm-deps-dev:** bump eslint-plugin-import-x from 4.17.0 to 4.17.1 ([#1126](https://github.com/AntonioVentilii/vici-app/issues/1126)) ([34fe224](https://github.com/AntonioVentilii/vici-app/commit/34fe2243c6f0f670ce7fb7637afe8f8e9ea64a48))
* **npm-deps-dev:** bump rolldown from 1.1.3 to 1.1.5 ([#1130](https://github.com/AntonioVentilii/vici-app/issues/1130)) ([3ee5f4a](https://github.com/AntonioVentilii/vici-app/commit/3ee5f4a13dee7626742e5973bff2da182f0a31cf))
* **npm-deps-dev:** bump typescript-eslint from 8.62.0 to 8.62.1 in the lint-kit group ([#1121](https://github.com/AntonioVentilii/vici-app/issues/1121)) ([718ed54](https://github.com/AntonioVentilii/vici-app/commit/718ed54590da728e7a2306433515f8d2bec9804d))
* **npm-deps-dev:** bump vite from 8.1.0 to 8.1.3 ([#1128](https://github.com/AntonioVentilii/vici-app/issues/1128)) ([b9c73b1](https://github.com/AntonioVentilii/vici-app/commit/b9c73b1bd1f892a5a83ecee2032c13f6114732a4))
* **npm-deps:** bump @lucide/svelte from 1.21.0 to 1.23.0 ([#1127](https://github.com/AntonioVentilii/vici-app/issues/1127)) ([4392bdf](https://github.com/AntonioVentilii/vici-app/commit/4392bdffd2db96ed3ae1d0b0f589a36324e50273))

## [1.8.21](https://github.com/AntonioVentilii/vici-app/compare/v1.8.20...v1.8.21) (2026-07-09)


### Features

* **satellite:** admin-gated profile-created + market-tags exports for the cockpit ([#1117](https://github.com/AntonioVentilii/vici-app/issues/1117)) ([10a04e4](https://github.com/AntonioVentilii/vici-app/commit/10a04e488b0da8121a5d854b92ddd0073fabbbff))

## [1.8.20](https://github.com/AntonioVentilii/vici-app/compare/v1.8.19...v1.8.20) (2026-07-08)


### Bug Fixes

* **analytics:** lower the export page ceiling to fit the IC instruction budget ([#1115](https://github.com/AntonioVentilii/vici-app/issues/1115)) ([009529f](https://github.com/AntonioVentilii/vici-app/commit/009529f80c473d47fd524574eefacd274d4287a9))

## [1.8.19](https://github.com/AntonioVentilii/vici-app/compare/v1.8.18...v1.8.19) (2026-07-08)


### Continuous Integration

* **deploy:** static JUNO_TOKEN auth only — stop the access-key bleed ([#1113](https://github.com/AntonioVentilii/vici-app/issues/1113)) ([6f3c60e](https://github.com/AntonioVentilii/vici-app/commit/6f3c60e729981804469563006d2ea3f4312a3c10))

## [1.8.18](https://github.com/AntonioVentilii/vici-app/compare/v1.8.17...v1.8.18) (2026-07-08)


### Features

* **analytics:** emit the silent taxonomy events on their existing write paths ([#1112](https://github.com/AntonioVentilii/vici-app/issues/1112)) ([14498ca](https://github.com/AntonioVentilii/vici-app/commit/14498ca097306981cee4d9bbb343b5e5dc02d11d))
* **satellite:** add app_get_analytics_user_stats query ([#1110](https://github.com/AntonioVentilii/vici-app/issues/1110)) ([0f253e3](https://github.com/AntonioVentilii/vici-app/commit/0f253e39f9582541b056ce81d5083132e267997c))

## [1.8.17](https://github.com/AntonioVentilii/vici-app/compare/v1.8.16...v1.8.17) (2026-07-08)


### Features

* **wc:** add QF market deck with 7-locale translations ([#1108](https://github.com/AntonioVentilii/vici-app/issues/1108)) ([e8b9bf8](https://github.com/AntonioVentilii/vici-app/commit/e8b9bf8b12dbccb9302e172fdbf92f37b9bd54d7))
* **wc:** schedule QF market releases ([#1107](https://github.com/AntonioVentilii/vici-app/issues/1107)) ([2cfdf0b](https://github.com/AntonioVentilii/vici-app/commit/2cfdf0b68da0cf720a5e3866d652497daa10e197))

## [1.8.16](https://github.com/AntonioVentilii/vici-app/compare/v1.8.15...v1.8.16) (2026-07-07)


### Bug Fixes

* **sw:** pass successful non-HTML navigations through instead of serving the shell ([#1104](https://github.com/AntonioVentilii/vici-app/issues/1104)) ([5094649](https://github.com/AntonioVentilii/vici-app/commit/50946492c6278b9b08810ba54506666ac86f1f0f))


### Styles

* **format:** reapply prettier 3.9 formatting ([#1106](https://github.com/AntonioVentilii/vici-app/issues/1106)) ([abf2714](https://github.com/AntonioVentilii/vici-app/commit/abf2714d1bad40ead60b51014787774ed9a503de))


### Miscellaneous Chores

* **github-actions:** bump actions/cache from 5.0.5 to 6.1.0 ([#1093](https://github.com/AntonioVentilii/vici-app/issues/1093)) ([2f7fade](https://github.com/AntonioVentilii/vici-app/commit/2f7fade570f0e87826d707f938a889cc5835de70))
* **npm-deps-dev:** bump @types/node from 26.0.0 to 26.0.1 ([#1094](https://github.com/AntonioVentilii/vici-app/issues/1094)) ([fdaa13a](https://github.com/AntonioVentilii/vici-app/commit/fdaa13a2fe7677c82282489e9dca55618accae46))
* **npm-deps-dev:** bump js-yaml from 4.2.0 to 4.3.0 ([#1097](https://github.com/AntonioVentilii/vici-app/issues/1097)) ([ecf50ec](https://github.com/AntonioVentilii/vici-app/commit/ecf50ec5d4d8f8014f5d6cea5cf85526ded13f37))
* **npm-deps-dev:** bump prettier from 3.8.5 to 3.9.3 ([#1096](https://github.com/AntonioVentilii/vici-app/issues/1096)) ([71d1cf2](https://github.com/AntonioVentilii/vici-app/commit/71d1cf268e9496454f28673a475b28483585cd9f))
* **npm-deps:** bump esrap from 2.2.12 to 2.2.13 ([#1095](https://github.com/AntonioVentilii/vici-app/issues/1095)) ([92cbe95](https://github.com/AntonioVentilii/vici-app/commit/92cbe9570a4dc19808b5f323ff1a1b2f4957d8b6))

## [1.8.15](https://github.com/AntonioVentilii/vici-app/compare/v1.8.14...v1.8.15) (2026-07-06)


### Bug Fixes

* **seo:** emit one page per market to stay under the certification instruction budget ([#1102](https://github.com/AntonioVentilii/vici-app/issues/1102)) ([46ca87a](https://github.com/AntonioVentilii/vici-app/commit/46ca87a62d196c5fad3c597971d25f34da36d93b))

## [1.8.14](https://github.com/AntonioVentilii/vici-app/compare/v1.8.13...v1.8.14) (2026-07-06)


### Features

* **seo:** generate sitemap + per-market crawler pages at deploy ([#1098](https://github.com/AntonioVentilii/vici-app/issues/1098)) ([c16a879](https://github.com/AntonioVentilii/vici-app/commit/c16a8791729c2060b2e99d8ddb2598ade15a1413))
* **seo:** keyword slugs for market share links ([#1100](https://github.com/AntonioVentilii/vici-app/issues/1100)) ([88ab0af](https://github.com/AntonioVentilii/vici-app/commit/88ab0af12536ff62ce0625f351858d9eecad4c88))


### Bug Fixes

* **seo:** strict share-param suffix, unique-match resolution ([#1101](https://github.com/AntonioVentilii/vici-app/issues/1101)) ([e12aae3](https://github.com/AntonioVentilii/vici-app/commit/e12aae3ce93db3009d21f4938f884b76fd6f13f5))

## [1.8.13](https://github.com/AntonioVentilii/vici-app/compare/v1.8.12...v1.8.13) (2026-07-03)


### Features

* **analytics:** country/locale dims + instrument real trades, league joins & watchlist ([#1089](https://github.com/AntonioVentilii/vici-app/issues/1089)) ([1707990](https://github.com/AntonioVentilii/vici-app/commit/170799043543de7eb36070bd2cf785a1bf1c2747))
* **analytics:** server-side capture of VXP payouts (vxp_awarded + streak_milestone) ([#1090](https://github.com/AntonioVentilii/vici-app/issues/1090)) ([ebac1d1](https://github.com/AntonioVentilii/vici-app/commit/ebac1d120c8913c9daf1fe023bc637b57d7c1af0))


### Documentation

* **spec:** reconcile merged spec statuses and PRODUCT.md drift ([#1087](https://github.com/AntonioVentilii/vici-app/issues/1087)) ([4fc4177](https://github.com/AntonioVentilii/vici-app/commit/4fc4177117811d0ab501057e3ff8810bcda9f268))


### Miscellaneous Chores

* **github-actions:** bump actions/checkout from 6.0.3 to 7.0.0 ([#1030](https://github.com/AntonioVentilii/vici-app/issues/1030)) ([8a78aa0](https://github.com/AntonioVentilii/vici-app/commit/8a78aa0717a7865446ddfdf3ff01c3e12ebf7739))

## [1.8.12](https://github.com/AntonioVentilii/vici-app/compare/v1.8.11...v1.8.12) (2026-07-02)


### Features

* **satellite:** add admin-gated app_delete_analytics_events (cockpit drain) ([#1085](https://github.com/AntonioVentilii/vici-app/issues/1085)) ([e0677c2](https://github.com/AntonioVentilii/vici-app/commit/e0677c207b43298700944eec6aeef773de5bf62d))


### Performance Improvements

* **satellite:** index market tags so battle scoping skips the metadata scan ([#1060](https://github.com/AntonioVentilii/vici-app/issues/1060)) ([e252f2d](https://github.com/AntonioVentilii/vici-app/commit/e252f2da28e0895572336ee4c4969d6e6b3c348e))

## [1.8.11](https://github.com/AntonioVentilii/vici-app/compare/v1.8.10...v1.8.11) (2026-07-02)


### Bug Fixes

* **satellite:** page analytics-events export by key, not updated_at (IC0522) ([#1083](https://github.com/AntonioVentilii/vici-app/issues/1083)) ([d50e78b](https://github.com/AntonioVentilii/vici-app/commit/d50e78bb09891f7d2df047b193945ab71074a771))

## [1.8.10](https://github.com/AntonioVentilii/vici-app/compare/v1.8.9...v1.8.10) (2026-07-01)


### Features

* **worlds:** standings reflect current opted-in roster; freeze closed months ([#1068](https://github.com/AntonioVentilii/vici-app/issues/1068)) ([5b6de71](https://github.com/AntonioVentilii/vici-app/commit/5b6de71a99a9691859e77c63d0b582f1e0a1acd3))

## [1.8.9](https://github.com/AntonioVentilii/vici-app/compare/v1.8.8...v1.8.9) (2026-07-01)


### Features

* **i18n:** translate market names on personal surfaces ([#1079](https://github.com/AntonioVentilii/vici-app/issues/1079)) ([cbe9bba](https://github.com/AntonioVentilii/vici-app/commit/cbe9bba28b0f54b56c8ac3a9f731c19af535e346))
* **wc:** add refreshed opening odds to R32 deck ([#1074](https://github.com/AntonioVentilii/vici-app/issues/1074)) ([d9bd99d](https://github.com/AntonioVentilii/vici-app/commit/d9bd99d563b6d4d25d42620b9fd6fde3ae3d9bc4))


### Bug Fixes

* **flow:** keep the daily-goal count monotonic under fast swiping ([#1080](https://github.com/AntonioVentilii/vici-app/issues/1080)) ([4162fb4](https://github.com/AntonioVentilii/vici-app/commit/4162fb4ee12233d96878399031310aad0a3ea835))
* **flow:** skeleton resolved-call titles until the markets catalog loads ([#1076](https://github.com/AntonioVentilii/vici-app/issues/1076)) ([8053ad1](https://github.com/AntonioVentilii/vici-app/commit/8053ad1ba812829011bfce0b94d795076bd89c24))
* **trade:** reject predictions placed after market expiry ([#1078](https://github.com/AntonioVentilii/vici-app/issues/1078)) ([0d58894](https://github.com/AntonioVentilii/vici-app/commit/0d58894b966be3a4f559ed888542ae0c5dc1b5eb))
* **wc:** remove matchday-squad void clause from R32 market resolutions ([#1077](https://github.com/AntonioVentilii/vici-app/issues/1077)) ([f944aec](https://github.com/AntonioVentilii/vici-app/commit/f944aec984ff62f85b13b84447b36bc520882684))


### Miscellaneous Chores

* **npm-deps-dev:** bump @types/node from 25.9.4 to 26.0.0 ([#1031](https://github.com/AntonioVentilii/vici-app/issues/1031)) ([45f5510](https://github.com/AntonioVentilii/vici-app/commit/45f55102aa76414ab2729ef2f6afad9fe5f7324e))
* **satellite:** remove dead clearing-executed-counts helper ([#1081](https://github.com/AntonioVentilii/vici-app/issues/1081)) ([e842797](https://github.com/AntonioVentilii/vici-app/commit/e842797e8c7452345f249f999f9b1be2ba78f56c))

## [1.8.8](https://github.com/AntonioVentilii/vici-app/compare/v1.8.7...v1.8.8) (2026-06-29)


### Features

* **wc:** add R32 market deck with 7-locale translations ([#1071](https://github.com/AntonioVentilii/vici-app/issues/1071)) ([cb79ed0](https://github.com/AntonioVentilii/vici-app/commit/cb79ed02b047e3284c505a8d8f6258b0496680bd))
* **wc:** schedule R32 market releases ([#1072](https://github.com/AntonioVentilii/vici-app/issues/1072)) ([22f4f3f](https://github.com/AntonioVentilii/vici-app/commit/22f4f3f7180227bbb8da82cadc88e813ce9fcff2))

## [1.8.7](https://github.com/AntonioVentilii/vici-app/compare/v1.8.6...v1.8.7) (2026-06-28)


### Features

* **privacy:** enforce leaderboard & Worlds sharing opt-outs ([#1069](https://github.com/AntonioVentilii/vici-app/issues/1069)) ([f395535](https://github.com/AntonioVentilii/vici-app/commit/f3955358d163bfe35a1664b24b5ddb151ae12a22))


### Tests

* **e2e:** unblock the two deterministically-failing Playwright specs ([#1066](https://github.com/AntonioVentilii/vici-app/issues/1066)) ([d176116](https://github.com/AntonioVentilii/vici-app/commit/d176116daa777cb2f3ea38204a7128fae6ed4ba6))

## [1.8.6](https://github.com/AntonioVentilii/vici-app/compare/v1.8.5...v1.8.6) (2026-06-28)


### Features

* **arena:** pulse battle scores while results compute ([#1061](https://github.com/AntonioVentilii/vici-app/issues/1061)) ([c7696db](https://github.com/AntonioVentilii/vici-app/commit/c7696db45c274a168ed22a263a2ad9dd3a8391f0))
* **onboarding:** redesign the in-flow gesture coach to dismiss on first call ([#1059](https://github.com/AntonioVentilii/vici-app/issues/1059)) ([b95374a](https://github.com/AntonioVentilii/vici-app/commit/b95374adeb244dd9100b06eefff1e672eb9013af))


### Bug Fixes

* **arena:** return to the originating tab when leaving a battle ([#1062](https://github.com/AntonioVentilii/vici-app/issues/1062)) ([5889d35](https://github.com/AntonioVentilii/vici-app/commit/5889d355ac79b47389e4e0a5142993d68ddc74c7))
* **wc:** reveal knockout-stage markets hidden by the release calendar ([#1064](https://github.com/AntonioVentilii/vici-app/issues/1064)) ([17b592d](https://github.com/AntonioVentilii/vici-app/commit/17b592d68e5ac40eccf5c1cdbc42f25484c8b136))

## [1.8.5](https://github.com/AntonioVentilii/vici-app/compare/v1.8.4...v1.8.5) (2026-06-27)


### Features

* **arena:** resolve league battles from clearing settlement history ([#1056](https://github.com/AntonioVentilii/vici-app/issues/1056)) ([2a3cb88](https://github.com/AntonioVentilii/vici-app/commit/2a3cb888d52f39fb74bd248c536819e64c6803cf))
* **onboarding:** cycle the handle placeholder with a typewriter animation ([#1053](https://github.com/AntonioVentilii/vici-app/issues/1053)) ([b48072e](https://github.com/AntonioVentilii/vici-app/commit/b48072e52381e5e03afdf43dbcaea550f7bb5946))
* **onboarding:** promote guest preview to a ghost button on sign-up ([#1057](https://github.com/AntonioVentilii/vici-app/issues/1057)) ([f1bbe17](https://github.com/AntonioVentilii/vici-app/commit/f1bbe177c445495b17957babd97967c341dd3390))


### Bug Fixes

* **arena:** keep viewer off a false [#01](https://github.com/AntonioVentilii/vici-app/issues/01) when friends tie on accuracy ([#1058](https://github.com/AntonioVentilii/vici-app/issues/1058)) ([290995c](https://github.com/AntonioVentilii/vici-app/commit/290995c1205c0dd12acad368d0d7b6aaeef7e64b))
* **flow:** out-of-funds takeover when VXP is fully in play ([#1048](https://github.com/AntonioVentilii/vici-app/issues/1048)) ([709faf6](https://github.com/AntonioVentilii/vici-app/commit/709faf6460af8f83cabdff1e7b59087472ae1f4d))
* **ios:** clear the status-bar safe-area on the authenticated app shell in standalone PWA ([#1054](https://github.com/AntonioVentilii/vici-app/issues/1054)) ([8cb72a4](https://github.com/AntonioVentilii/vici-app/commit/8cb72a4be8123ca046d0e94cd59a4d9b0691d289))
* **onboarding:** drop em dash from the skip-onboarding label ([#1051](https://github.com/AntonioVentilii/vici-app/issues/1051)) ([58067a3](https://github.com/AntonioVentilii/vici-app/commit/58067a358b6c286864dd7ac1f50769c5767c9adf))
* **settings:** make sign-out feel responsive ([#1052](https://github.com/AntonioVentilii/vici-app/issues/1052)) ([46d8d75](https://github.com/AntonioVentilii/vici-app/commit/46d8d756f5e7d681e0ef245ae72b485243628c86))


### Miscellaneous Chores

* Update ICDC declarations ([e193ed3](https://github.com/AntonioVentilii/vici-app/commit/e193ed3cc80b1695bc5649a8e617344802f62a76))


### Code Refactoring

* **arena:** replace live battle card CTA label with a centered arrow ([#1042](https://github.com/AntonioVentilii/vici-app/issues/1042)) ([949c15e](https://github.com/AntonioVentilii/vici-app/commit/949c15e05c2693c47c679299f4a62e8ab2455885))

## [1.8.4](https://github.com/AntonioVentilii/vici-app/compare/v1.8.3...v1.8.4) (2026-06-27)


### Features

* **leagues:** collapse visibility model to Open and Private ([#1045](https://github.com/AntonioVentilii/vici-app/issues/1045)) ([5177ba7](https://github.com/AntonioVentilii/vici-app/commit/5177ba72b2a552e6dc89ca0f8ba3a9a4d33d9d2b))


### Bug Fixes

* **flow:** hold transient banners longer so they stay readable ([#1050](https://github.com/AntonioVentilii/vici-app/issues/1050)) ([9869aa5](https://github.com/AntonioVentilii/vici-app/commit/9869aa5fb72a02629a2a63898a3a9de7cfc50b16))
* **flow:** span the entry overlay full-bleed on desktop ([#1049](https://github.com/AntonioVentilii/vici-app/issues/1049)) ([83e8616](https://github.com/AntonioVentilii/vici-app/commit/83e8616227607ff196833aa0d30c60e7d23cbd3e))
* **pwa:** navigation-fallback service worker to mask transient gateway 500s on OAuth return ([#1046](https://github.com/AntonioVentilii/vici-app/issues/1046)) ([64c67a1](https://github.com/AntonioVentilii/vici-app/commit/64c67a145c3226dd319015c217d824f35bc4096d))


### Miscellaneous Chores

* Update ICDC declarations ([35a2a4b](https://github.com/AntonioVentilii/vici-app/commit/35a2a4bd712b9b8acfdd7ed5aba9d9a9acaf74a3))

## [1.8.3](https://github.com/AntonioVentilii/vici-app/compare/v1.8.2...v1.8.3) (2026-06-27)


### Features

* **arena:** friends YOU row at its real rank, sticky to nearest edge ([#1020](https://github.com/AntonioVentilii/vici-app/issues/1020)) ([1e323bd](https://github.com/AntonioVentilii/vici-app/commit/1e323bdcd23da4c5bf0c814dbd23873dd2a9a8e0))
* **arena:** show viewer's real rank on the friends YOU row ([#1017](https://github.com/AntonioVentilii/vici-app/issues/1017)) ([e06a1dd](https://github.com/AntonioVentilii/vici-app/commit/e06a1dd0d3230ab934ae72d4788f224cc51d21e8))
* **dash:** getting-started checklist on the first-run dashboard ([#1039](https://github.com/AntonioVentilii/vici-app/issues/1039)) ([db26aea](https://github.com/AntonioVentilii/vici-app/commit/db26aeaa20dd810f90ab703e2bd0bef42f72bf54))


### Bug Fixes

* **arena:** always open Friends on Arena entry ([#1038](https://github.com/AntonioVentilii/vici-app/issues/1038)) ([0df462a](https://github.com/AntonioVentilii/vici-app/commit/0df462aa2bbc2c99e45a42a07d1da8fa088275ee))
* **auth:** request persistent storage to survive iOS delegation eviction ([#1035](https://github.com/AntonioVentilii/vici-app/issues/1035)) ([cb03c6a](https://github.com/AntonioVentilii/vici-app/commit/cb03c6ac6fe874d49af94c68d37acd723ce059aa))
* **dash:** unify transaction-history summary with holdings breakdown ([#1040](https://github.com/AntonioVentilii/vici-app/issues/1040)) ([32ebd7e](https://github.com/AntonioVentilii/vici-app/commit/32ebd7e65ba5965f584e8ccc57ef23d8217dd2a7))
* **ios:** clear the status-bar safe-area on the landing nav in standalone PWA ([#1044](https://github.com/AntonioVentilii/vici-app/issues/1044)) ([b4572fc](https://github.com/AntonioVentilii/vici-app/commit/b4572fc4ed25752eb3dcbbcd699d5b6c7d55a4d4))
* **ios:** stop the bottom-sheet inset doubling up with the visual-viewport pin ([#1041](https://github.com/AntonioVentilii/vici-app/issues/1041)) ([01e7a28](https://github.com/AntonioVentilii/vici-app/commit/01e7a2877d804f643412e8c3ccc1fa6f7ac54b57))
* **onboarding:** drop duplicate legal block from sign-up step ([#1032](https://github.com/AntonioVentilii/vici-app/issues/1032)) ([96e8932](https://github.com/AntonioVentilii/vici-app/commit/96e8932743e1c3a153d611cd8322f61841ee1dbb))
* **onboarding:** restore earned-handle subtitle copy ([#1036](https://github.com/AntonioVentilii/vici-app/issues/1036)) ([9f60d23](https://github.com/AntonioVentilii/vici-app/commit/9f60d23d93d9f5b216b6db17b6051fa1cbae323c))
* **pwa:** lock installed app to portrait and match splash background ([#1028](https://github.com/AntonioVentilii/vici-app/issues/1028)) ([4227697](https://github.com/AntonioVentilii/vici-app/commit/42276974f4794437c7849e433abb950e0359782b))
* **ui:** center auth-hydration loader and match boot-loader size ([#1033](https://github.com/AntonioVentilii/vici-app/issues/1033)) ([40b69ef](https://github.com/AntonioVentilii/vici-app/commit/40b69ef02afcca98545ad829b9a8aa2a324b6da1))
* **ui:** theme-aware floating companion background ([#1027](https://github.com/AntonioVentilii/vici-app/issues/1027)) ([bdabc11](https://github.com/AntonioVentilii/vici-app/commit/bdabc11ac68c752e362c130f14992eade181b432))


### Documentation

* **spec:** mark friends YOU row sticky spec Implemented ([#1029](https://github.com/AntonioVentilii/vici-app/issues/1029)) ([1544e83](https://github.com/AntonioVentilii/vici-app/commit/1544e838418931a295e67e5b21097a4429ccea4e))


### Continuous Integration

* **release-please:** always-bump-patch, command minor/major via Release-As ([#1025](https://github.com/AntonioVentilii/vici-app/issues/1025)) ([9c628bd](https://github.com/AntonioVentilii/vici-app/commit/9c628bd2020e0c455f0d407809c388fed557626b))

## [1.8.2](https://github.com/AntonioVentilii/vici-app/compare/v1.8.1...v1.8.2) (2026-06-26)


### Features

* **admin:** show settler handle alongside principal in Oracle Settlers ([#1021](https://github.com/AntonioVentilii/vici-app/issues/1021)) ([c6163ab](https://github.com/AntonioVentilii/vici-app/commit/c6163ab6046de158e7e07cb4523031557bd21919))
* **inbox:** live streak and level milestone notifications ([#1006](https://github.com/AntonioVentilii/vici-app/issues/1006)) ([5ab9f8e](https://github.com/AntonioVentilii/vici-app/commit/5ab9f8e6584f4ba6cc3f4e048b71132bd1ff8edb))


### Bug Fixes

* **arena:** align Global ranking card with the leaderboard's accuracy rank ([#1018](https://github.com/AntonioVentilii/vici-app/issues/1018)) ([87cd24d](https://github.com/AntonioVentilii/vici-app/commit/87cd24dd335b8836082d07314e454d4dfad5be08))
* **arena:** clarify friend results — passive "resolved" copy + W/L record ([#1016](https://github.com/AntonioVentilii/vici-app/issues/1016)) ([b122f1a](https://github.com/AntonioVentilii/vici-app/commit/b122f1a0472bf606b815993c10bb739a83e99de1))
* **battle:** back nav returns to actual previous page ([#1015](https://github.com/AntonioVentilii/vici-app/issues/1015)) ([c385103](https://github.com/AntonioVentilii/vici-app/commit/c3851030f4994faa5b966cfd8a0b6a6fe2e05e00))
* **battles:** restart baseline-less legacy battles so they show live results ([#1019](https://github.com/AntonioVentilii/vici-app/issues/1019)) ([5ebc9c9](https://github.com/AntonioVentilii/vici-app/commit/5ebc9c9aaab0b9fff233bfac334ac7102d554efd))
* **lint:** resolve preserve-caught-error and no-useless-assignment errors ([#1013](https://github.com/AntonioVentilii/vici-app/issues/1013)) ([74ccbf5](https://github.com/AntonioVentilii/vici-app/commit/74ccbf5d589ae2b0a35cd296d01e16e6f505f5d8))
* **signup:** route into app immediately after in-page passkey sign-up ([#1014](https://github.com/AntonioVentilii/vici-app/issues/1014)) ([beea2f1](https://github.com/AntonioVentilii/vici-app/commit/beea2f1fbe4972f852611d6bc580aa19758928df))


### Miscellaneous Chores

* npm install ([315e487](https://github.com/AntonioVentilii/vici-app/commit/315e4872b93f5730796998ef9e8f044445a8b84a))
* **release:** force v1.8.2 patch ([#1023](https://github.com/AntonioVentilii/vici-app/issues/1023)) ([9edbef3](https://github.com/AntonioVentilii/vici-app/commit/9edbef34552cd1d694162de39a2030a0370eef6f))
* **vxp:** one-time streak-underpayment backfill endpoint ([#1004](https://github.com/AntonioVentilii/vici-app/issues/1004)) ([7d6bc6e](https://github.com/AntonioVentilii/vici-app/commit/7d6bc6e61bcce1353361f4450b669c2b1fb0bdd0))


### Code Refactoring

* **onboarding:** collapse to a single unversioned onboarding ([#1011](https://github.com/AntonioVentilii/vici-app/issues/1011)) ([ac5c771](https://github.com/AntonioVentilii/vici-app/commit/ac5c771c2dcd946f06a6cf41e599d4caa1436b5a))

## [1.8.1](https://github.com/AntonioVentilii/vici-app/compare/v1.8.0...v1.8.1) (2026-06-26)


### Features

* **arena:** battle proposer handle + settling state (resolution spec) ([#1003](https://github.com/AntonioVentilii/vici-app/issues/1003)) ([ee041f3](https://github.com/AntonioVentilii/vici-app/commit/ee041f39b3bb817d32374a805696958a5fcc6619))


### Bug Fixes

* **analytics:** paginate getAnalyticsEvents at the datastore (IC0522) ([#1001](https://github.com/AntonioVentilii/vici-app/issues/1001)) ([4bba1d7](https://github.com/AntonioVentilii/vici-app/commit/4bba1d7e262c2394cbe3cc90dfaaae19eb4a0144))
* **onboarding:** remove double @ in handle input placeholder ([#1009](https://github.com/AntonioVentilii/vici-app/issues/1009)) ([ec2d213](https://github.com/AntonioVentilii/vici-app/commit/ec2d2139b611e611337a34ced9cdbe06671c9596))
* **pwa:** capture beforeinstallprompt early so the install row shows ([#1005](https://github.com/AntonioVentilii/vici-app/issues/1005)) ([8f2ca2c](https://github.com/AntonioVentilii/vici-app/commit/8f2ca2cb2e030a95036216f8fd471844929fbe8a))


### Miscellaneous Chores

* **release:** force v1.8.1 patch ([#1010](https://github.com/AntonioVentilii/vici-app/issues/1010)) ([0c802e8](https://github.com/AntonioVentilii/vici-app/commit/0c802e8e3ac7f7432f4cc473b4d38cef0bd56878))

## [1.8.0](https://github.com/AntonioVentilii/vici-app/compare/v0.3.0...v1.8.0) (2026-06-26)


### Bug Fixes

* **flow:** make guest Flow preview actually load ([#999](https://github.com/AntonioVentilii/vici-app/issues/999)) ([6b8d809](https://github.com/AntonioVentilii/vici-app/commit/6b8d809c7bb4c5c3e7e36132512ef053ea857d90))
* **onboarding:** route first-touch bootstrap through the patch queue ([#1000](https://github.com/AntonioVentilii/vici-app/issues/1000)) ([6ef165a](https://github.com/AntonioVentilii/vici-app/commit/6ef165a3d6f2734559b815404752403912f3659f))


### Miscellaneous Chores

* **release:** force next release to v1.8.0 ([#997](https://github.com/AntonioVentilii/vici-app/issues/997)) ([d21d1ab](https://github.com/AntonioVentilii/vici-app/commit/d21d1abe94f0ef45ef10c6a705b84fe3e9e8b895))

## [0.3.0](https://github.com/AntonioVentilii/vici-app/compare/v0.2.10...v0.3.0) (2026-06-26)


### Features

* **analytics:** admin-gated getAnalyticsEvents export query for the cockpit ([#993](https://github.com/AntonioVentilii/vici-app/issues/993)) ([c1af2b1](https://github.com/AntonioVentilii/vici-app/commit/c1af2b10b4e346c7c33751695d2588d38cadcbcf))
* **arena:** battle opponent notification (S10) ([#986](https://github.com/AntonioVentilii/vici-app/issues/986)) ([4c3ad2f](https://github.com/AntonioVentilii/vici-app/commit/4c3ad2f4ff995e6b78e144612e30eef1e64a4599))
* **arena:** Recent results friend digest (S7-B) ([#981](https://github.com/AntonioVentilii/vici-app/issues/981)) ([2f2b72e](https://github.com/AntonioVentilii/vici-app/commit/2f2b72e12dbb27fbb504ad4de2384b96c1587449))
* **arena:** resolved_results collection (S7-A) ([#988](https://github.com/AntonioVentilii/vici-app/issues/988)) ([6d9371c](https://github.com/AntonioVentilii/vici-app/commit/6d9371c5015d09f8cc2a6c47b5b9f1edb11cc6b4))
* **auth:** sign-in V3 re-skin + passkey-first (S3) ([#982](https://github.com/AntonioVentilii/vici-app/issues/982)) ([b74ed01](https://github.com/AntonioVentilii/vici-app/commit/b74ed017814fce119658c790bad4f706a16e18d9))
* **dash:** two-bucket holdings sheet (S11) ([#987](https://github.com/AntonioVentilii/vici-app/issues/987)) ([ca97638](https://github.com/AntonioVentilii/vici-app/commit/ca976386c835b2c0928087c339963718fdba90e6))
* **leagues:** challenge admin-gating + promote-to-admin (S9) ([#985](https://github.com/AntonioVentilii/vici-app/issues/985)) ([3313fa5](https://github.com/AntonioVentilii/vici-app/commit/3313fa5a4cf87fc1fe27a8a85a176dd6a7a16bc1))
* **leagues:** visibility cards, default Open (S8) ([#984](https://github.com/AntonioVentilii/vici-app/issues/984)) ([601402c](https://github.com/AntonioVentilii/vici-app/commit/601402cfba4a47bd29662c87c60c83efc0ff13d8))
* **onboarding:** first-visit surface tips (S4) ([#983](https://github.com/AntonioVentilii/vici-app/issues/983)) ([2b3ffc0](https://github.com/AntonioVentilii/vici-app/commit/2b3ffc02c480d2b73325e8e8bde33b56b45cea3c))
* **onboarding:** guest mode preview + convert (S2) ([#980](https://github.com/AntonioVentilii/vici-app/issues/980)) ([8c8d640](https://github.com/AntonioVentilii/vici-app/commit/8c8d6401608312ea34c940b1ed3f219453852a00))
* **onboarding:** one-step handle screen (S1) ([#979](https://github.com/AntonioVentilii/vici-app/issues/979)) ([3484dce](https://github.com/AntonioVentilii/vici-app/commit/3484dce044eb1dd6d849a4c0751c9de1b23f1d18))
* **pwa:** add-to-home-screen install (S5) ([#978](https://github.com/AntonioVentilii/vici-app/issues/978)) ([0352584](https://github.com/AntonioVentilii/vici-app/commit/035258419ea0397a14d8a1a9e10ddd6588274762))


### Bug Fixes

* **leaderboard:** qualify gate + Bayesian-shrinkage ranking ([#976](https://github.com/AntonioVentilii/vici-app/issues/976)) ([767912d](https://github.com/AntonioVentilii/vici-app/commit/767912dcc199a1e72478299375555711d89d074b))
* **onboarding:** close profile-bootstrap race that drops the handle ([#990](https://github.com/AntonioVentilii/vici-app/issues/990)) ([b240cc0](https://github.com/AntonioVentilii/vici-app/commit/b240cc097cdd4c82a79b9308c25503c873ace744))


### Documentation

* **specs:** flip merged V1.8 specs to Implemented ([#991](https://github.com/AntonioVentilii/vici-app/issues/991)) ([f490810](https://github.com/AntonioVentilii/vici-app/commit/f49081039a7bce43a9ac3b95bdcd6e1f3ab4163e))


### Miscellaneous Chores

* **release:** force next release to v0.3.0 ([#996](https://github.com/AntonioVentilii/vici-app/issues/996)) ([01fd3dd](https://github.com/AntonioVentilii/vici-app/commit/01fd3ddf9f249fbc1fc4391e1e5ce9b66800d46c))
* **release:** pin next release to v0.3.0 ([#994](https://github.com/AntonioVentilii/vici-app/issues/994)) ([ee9f638](https://github.com/AntonioVentilii/vici-app/commit/ee9f638a548c9e62894647472b5e8f2b856c1e2a))
* **release:** v0.3.0 ([#992](https://github.com/AntonioVentilii/vici-app/issues/992)) ([6e304ac](https://github.com/AntonioVentilii/vici-app/commit/6e304acf52ad6daa3f1912bbc5cb4c73fae6e7ac))

## [0.2.10](https://github.com/AntonioVentilii/vici-app/compare/v0.2.9...v0.2.10) (2026-06-25)


### Bug Fixes

* **flow:** make WC artwork team-led ([#973](https://github.com/AntonioVentilii/vici-app/issues/973)) ([dedd6a2](https://github.com/AntonioVentilii/vici-app/commit/dedd6a258821e37a6d97fdf783e427c4261a7d10))
* **flow:** use catalogued WC artwork ([#972](https://github.com/AntonioVentilii/vici-app/issues/972)) ([897f5fe](https://github.com/AntonioVentilii/vici-app/commit/897f5fe49a4688318aeb43af50720c06370a9a17))


### Miscellaneous Chores

* **npm-deps-dev:** bump the lint-kit group across 1 directory with 4 updates ([#960](https://github.com/AntonioVentilii/vici-app/issues/960)) ([7d8cf42](https://github.com/AntonioVentilii/vici-app/commit/7d8cf4228b11652103e40633cdf02e3181131254))


### Tests

* **admin:** add data-tid hooks to the resolutions page ([#974](https://github.com/AntonioVentilii/vici-app/issues/974)) ([1d8fa23](https://github.com/AntonioVentilii/vici-app/commit/1d8fa2379c1af69ac311dc5b8503f9b660743ea0))

## [0.2.9](https://github.com/AntonioVentilii/vici-app/compare/v0.2.8...v0.2.9) (2026-06-23)


### Features

* **arena:** surface live battles and show who's winning ([#967](https://github.com/AntonioVentilii/vici-app/issues/967)) ([524deb9](https://github.com/AntonioVentilii/vici-app/commit/524deb96b7700246a80a1e7d0cd83e78046465a2))

## [0.2.8](https://github.com/AntonioVentilii/vici-app/compare/v0.2.7...v0.2.8) (2026-06-22)


### Bug Fixes

* **flow:** render the landing payout VXP unit in markup, not a global ::after ([#963](https://github.com/AntonioVentilii/vici-app/issues/963)) ([d8d2be2](https://github.com/AntonioVentilii/vici-app/commit/d8d2be225eff614053a6f9f87d2ac26decafb61d))
* **inbox:** stop seeding fake notifications for new users ([#964](https://github.com/AntonioVentilii/vici-app/issues/964)) ([98cd87b](https://github.com/AntonioVentilii/vici-app/commit/98cd87b73df0e0eafdf6a8fa2b258d50bd69ff72))

## [0.2.7](https://github.com/AntonioVentilii/vici-app/compare/v0.2.6...v0.2.7) (2026-06-22)


### Features

* **arena:** deep-link friend-request notification to the Accept control ([#961](https://github.com/AntonioVentilii/vici-app/issues/961)) ([9d30e15](https://github.com/AntonioVentilii/vici-app/commit/9d30e15e0e5f57184fa86d22667450babe217692))

## [0.2.6](https://github.com/AntonioVentilii/vici-app/compare/v0.2.5...v0.2.6) (2026-06-22)


### Features

* **market-detail:** show real traded volume instead of "New" ([#955](https://github.com/AntonioVentilii/vici-app/issues/955)) ([5f462f9](https://github.com/AntonioVentilii/vici-app/commit/5f462f9cb63595932724206eb77df5b4ff8b77fa))
* **market-list:** show real traded volume on cards ([#954](https://github.com/AntonioVentilii/vici-app/issues/954)) ([91989f9](https://github.com/AntonioVentilii/vici-app/commit/91989f90cec85f1744f8e7bb783c6d37379b8b95))
* **markets:** disclose maker-seeded order-book liquidity on market detail ([#947](https://github.com/AntonioVentilii/vici-app/issues/947)) ([0bf7c7f](https://github.com/AntonioVentilii/vici-app/commit/0bf7c7f57aebb8e4b2260a414effbbf62f40855c))
* **vxp:** credit real VXP for flow milestones and overtime ([#956](https://github.com/AntonioVentilii/vici-app/issues/956)) ([91f3aad](https://github.com/AntonioVentilii/vici-app/commit/91f3aad6d92cd0924e309c12af14b3307bbc6330))


### Bug Fixes

* **i18n:** natural pt-BR market wording (clean sheet, contra, ganhar de) ([#937](https://github.com/AntonioVentilii/vici-app/issues/937)) ([a7905ff](https://github.com/AntonioVentilii/vici-app/commit/a7905ff86fd0ff57148b8ba90462221fe887ee32))
* **i18n:** use "ganhar" over "vencer" in pt-BR market translations ([#935](https://github.com/AntonioVentilii/vici-app/issues/935)) ([e851ef8](https://github.com/AntonioVentilii/vici-app/commit/e851ef8d801292b972089c30ebb5859e083aede6))
* **market-detail:** pulse MY CALL while the position read is in flight ([#952](https://github.com/AntonioVentilii/vici-app/issues/952)) ([3bdf0d2](https://github.com/AntonioVentilii/vici-app/commit/3bdf0d22141e938ded0629257397ea8d3f7c6ae5))
* **market-detail:** show real book liquidity instead of zero ([#951](https://github.com/AntonioVentilii/vici-app/issues/951)) ([17a4d92](https://github.com/AntonioVentilii/vici-app/commit/17a4d928e62d7c1319e145711d068a6fa865e03b))
* **menagerie:** drop misleading reveal CTA, make tap-anywhere the sole affordance ([#948](https://github.com/AntonioVentilii/vici-app/issues/948)) ([cc383bc](https://github.com/AntonioVentilii/vici-app/commit/cc383bc404b906772c6aca1f3f5c58cbf59760dd))
* **vxp:** pay streak awards in base units, not raw whole-VXP ints ([#957](https://github.com/AntonioVentilii/vici-app/issues/957)) ([79f908c](https://github.com/AntonioVentilii/vici-app/commit/79f908c822c9c71d046c0cd4000e5ce9248930cc))


### Documentation

* **flow:** reconcile Flow Motion (Doc C) spec + align design.md to the shipped engine ([#958](https://github.com/AntonioVentilii/vici-app/issues/958)) ([9192e87](https://github.com/AntonioVentilii/vici-app/commit/9192e87e222578f7feedc8ea5abc9350435d48bd))


### Miscellaneous Chores

* **lint:** treat eslint warnings as errors and fix outstanding warnings ([#950](https://github.com/AntonioVentilii/vici-app/issues/950)) ([2d2c73b](https://github.com/AntonioVentilii/vici-app/commit/2d2c73b3b1a5b6dcaa6508695b263c03f4a7dedb))
* **npm-deps-dev:** bump @sveltejs/kit from 2.63.0 to 2.65.0 ([#946](https://github.com/AntonioVentilii/vici-app/issues/946)) ([69b8e1f](https://github.com/AntonioVentilii/vici-app/commit/69b8e1fb825b102a02c92a9fed65839ca5ef190e))
* **npm-deps-dev:** bump @vitest/eslint-plugin from 1.6.19 to 1.6.20 ([#938](https://github.com/AntonioVentilii/vici-app/issues/938)) ([bd41a90](https://github.com/AntonioVentilii/vici-app/commit/bd41a9060a6c4a6bfb26955521f0ab1faa4facae))
* **npm-deps-dev:** bump postcss-selector-parser from 7.1.1 to 7.1.4 ([#943](https://github.com/AntonioVentilii/vici-app/issues/943)) ([e51e3a6](https://github.com/AntonioVentilii/vici-app/commit/e51e3a61bc93f5c0fb971cc6ca8693211b6a53df))
* **npm-deps-dev:** bump prettier from 3.8.3 to 3.8.4 ([#939](https://github.com/AntonioVentilii/vici-app/issues/939)) ([4552298](https://github.com/AntonioVentilii/vici-app/commit/45522982b85a35206adadfbc190d7bddc36a1256))
* **npm-deps-dev:** bump side-channel from 1.1.0 to 1.1.1 ([#940](https://github.com/AntonioVentilii/vici-app/issues/940)) ([5aa9bf7](https://github.com/AntonioVentilii/vici-app/commit/5aa9bf7bb069a195effa754cecaf7cdad682c3cc))
* **npm-deps-dev:** bump svelte from 5.56.2 to 5.56.3 ([#941](https://github.com/AntonioVentilii/vici-app/issues/941)) ([8d65bc1](https://github.com/AntonioVentilii/vici-app/commit/8d65bc103108fcc542f0697d36134060ebe66b0f))
* **npm-deps-dev:** bump which-typed-array from 1.1.20 to 1.1.22 ([#944](https://github.com/AntonioVentilii/vici-app/issues/944)) ([cd86dc0](https://github.com/AntonioVentilii/vici-app/commit/cd86dc0cfdc48e6dc83c66ea34d0f217a98a7a80))
* **npm-deps:** bump @lucide/svelte from 1.17.0 to 1.18.0 ([#942](https://github.com/AntonioVentilii/vici-app/issues/942)) ([66aecc8](https://github.com/AntonioVentilii/vici-app/commit/66aecc8276fa3bc238002100ad2fabf768505aa2))
* **npm-deps:** bump acorn from 8.16.0 to 8.17.0 ([#945](https://github.com/AntonioVentilii/vici-app/issues/945)) ([4d11786](https://github.com/AntonioVentilii/vici-app/commit/4d11786733aed3390f1ed91ff9493fd761cf0aaf))
* **spec:** mark friend-feed reaction-redesign Implemented + drop merged asset ([#959](https://github.com/AntonioVentilii/vici-app/issues/959)) ([97a1b7b](https://github.com/AntonioVentilii/vici-app/commit/97a1b7bca7ab65f83fec60809fd3ddeb9978ba4f))
* Update ICDC declarations ([ed0d9c5](https://github.com/AntonioVentilii/vici-app/commit/ed0d9c5c2931b8c0ff365cdb6e3ce82328e3be3a))


### Code Refactoring

* **leagues:** unify league challenge into the create-a-battle wizard ([#949](https://github.com/AntonioVentilii/vici-app/issues/949)) ([b24f042](https://github.com/AntonioVentilii/vici-app/commit/b24f0422254ebc7113b4854a559aa4ba42a3a6bd))

## [0.2.5](https://github.com/AntonioVentilii/vici-app/compare/v0.2.4...v0.2.5) (2026-06-18)


### Bug Fixes

* **satellite:** allow market translations for registered soon-tier locales ([#932](https://github.com/AntonioVentilii/vici-app/issues/932)) ([c836e01](https://github.com/AntonioVentilii/vici-app/commit/c836e013fc18d28b59e9bfc9d76ee127f1f7c13f))

## [0.2.4](https://github.com/AntonioVentilii/vici-app/compare/v0.2.3...v0.2.4) (2026-06-18)


### Features

* **arena:** finalize settled battles silently with a "finalizing" indicator ([#928](https://github.com/AntonioVentilii/vici-app/issues/928)) ([8ba1e34](https://github.com/AntonioVentilii/vici-app/commit/8ba1e34969d2f7d684cbefaf013e3f7c766785a1))
* **arena:** let any league member finalize a settled battle ([#929](https://github.com/AntonioVentilii/vici-app/issues/929)) ([cb736a8](https://github.com/AntonioVentilii/vici-app/commit/cb736a8b024f2ee5321078d28a0159ac6f597048))
* **i18n:** add Brazilian Portuguese (pt-BR) market translations ([#930](https://github.com/AntonioVentilii/vici-app/issues/930)) ([2214710](https://github.com/AntonioVentilii/vici-app/commit/221471021cf3118a1cfe97b9618fa451ffc5abf7))


### Bug Fixes

* **arena:** distinguish duplicate incoming challenges in the Battles inbox ([#919](https://github.com/AntonioVentilii/vici-app/issues/919)) ([aa0963a](https://github.com/AntonioVentilii/vici-app/commit/aa0963a5bad534c291bdcaf5f077e5917ccfcf60))
* **flow:** animate the card flip on iOS (WebKit 3D transforms) ([#921](https://github.com/AntonioVentilii/vici-app/issues/921)) ([4b55404](https://github.com/AntonioVentilii/vici-app/commit/4b55404402accd48a57a3f21a940d6247437e932))
* **flow:** animate the card flip on iOS instead of snapping ([#927](https://github.com/AntonioVentilii/vici-app/issues/927)) ([888e7b4](https://github.com/AntonioVentilii/vici-app/commit/888e7b49a53dd8fb38f3e9fe6f66f4078a721505))
* **i18n:** detect pt-BR on first visit and correct Brazilian Portuguese terms ([#923](https://github.com/AntonioVentilii/vici-app/issues/923)) ([95234b0](https://github.com/AntonioVentilii/vici-app/commit/95234b0e8c7d8ea10a5c3db6d2f5748fe52f312c))
* **onboarding:** localize the sample swipe card question ([#922](https://github.com/AntonioVentilii/vici-app/issues/922)) ([0cf12ad](https://github.com/AntonioVentilii/vici-app/commit/0cf12adb48b20297eb1ced0dd553e4eba7da73a0))
* **onboarding:** persist picks across every sign-in provider ([#926](https://github.com/AntonioVentilii/vici-app/issues/926)) ([bd4e050](https://github.com/AntonioVentilii/vici-app/commit/bd4e050763747312e8bdebd90ca2e467ee82f540))
* **onboarding:** persist the chosen country (favorite team) reliably ([#924](https://github.com/AntonioVentilii/vici-app/issues/924)) ([ac0e6ff](https://github.com/AntonioVentilii/vici-app/commit/ac0e6ffe79b566af69abf5b9dc311d53cb72ae9e))
* **onboarding:** preserve league invite through the signup handoff ([#931](https://github.com/AntonioVentilii/vici-app/issues/931)) ([ce79c24](https://github.com/AntonioVentilii/vici-app/commit/ce79c248030479c929997db5bcfc26aff8208466))


### Continuous Integration

* **checks:** add a scope-required PR title check ([#918](https://github.com/AntonioVentilii/vici-app/issues/918)) ([6a6f734](https://github.com/AntonioVentilii/vici-app/commit/6a6f73497fd1af0cbb06f370c5e88f3d3120825e))

## [0.2.3](https://github.com/AntonioVentilii/vici-app/compare/v0.2.2...v0.2.3) (2026-06-16)


### Features

* **arena:** surface, decline, and expire battle proposals; accept starts the clock ([#917](https://github.com/AntonioVentilii/vici-app/issues/917)) ([b1aec79](https://github.com/AntonioVentilii/vici-app/commit/b1aec79be965ba8b7b64c0720579fc95ab6f36c6))


### Bug Fixes

* **css:** drop invalid :global() wrappers from global stylesheet ([#916](https://github.com/AntonioVentilii/vici-app/issues/916)) ([7a59bef](https://github.com/AntonioVentilii/vici-app/commit/7a59bef5b3f5d4f26b2c3878a74113e69d248916))


### Miscellaneous Chores

* **npm-deps-dev:** bump js-yaml from 4.1.1 to 4.2.0 ([#913](https://github.com/AntonioVentilii/vici-app/issues/913)) ([39b232c](https://github.com/AntonioVentilii/vici-app/commit/39b232c291c500469ea7f36d105283c545487627))

## [0.2.2](https://github.com/AntonioVentilii/vici-app/compare/v0.2.1...v0.2.2) (2026-06-15)


### Features

* **arena:** resolve battles from real league accuracy, automatically ([#912](https://github.com/AntonioVentilii/vici-app/issues/912)) ([024aed9](https://github.com/AntonioVentilii/vici-app/commit/024aed998b07a70d778af6244d821ca61a3e641b))


### Bug Fixes

* **markets:** point-lookup market translations instead of scanning the collection ([#911](https://github.com/AntonioVentilii/vici-app/issues/911)) ([0b5ffd3](https://github.com/AntonioVentilii/vici-app/commit/0b5ffd311897773fc80528f625340f3ccf67e7f2))

## [0.2.1](https://github.com/AntonioVentilii/vici-app/compare/v0.2.0...v0.2.1) (2026-06-15)


### Features

* **dash:** skeleton the referral + today figures while their async data loads ([#909](https://github.com/AntonioVentilii/vici-app/issues/909)) ([4358010](https://github.com/AntonioVentilii/vici-app/commit/4358010496c4354f11070e365f86edb7708217d3))


### Bug Fixes

* **arena:** tolerate + observe failed reaction reads at startup ([#908](https://github.com/AntonioVentilii/vici-app/issues/908)) ([76eca50](https://github.com/AntonioVentilii/vici-app/commit/76eca5071961114ac0bd86546f27a3d6b4be55b8))
* **leagues:** clarify privacy gates discovery, not joining ([#910](https://github.com/AntonioVentilii/vici-app/issues/910)) ([6407522](https://github.com/AntonioVentilii/vici-app/commit/64075222392952dfdc8d78051f997ef9cf7a67f1))
* **onboarding:** stop the login stats-sync race from dropping onboarding picks ([#906](https://github.com/AntonioVentilii/vici-app/issues/906)) ([9e7a460](https://github.com/AntonioVentilii/vici-app/commit/9e7a460eaea4fbaeebb6d5f76c50718f25f4aae6))

## [0.2.0](https://github.com/AntonioVentilii/vici-app/compare/v0.1.17...v0.2.0) (2026-06-15)


### ⚠ BREAKING CHANGES

* **markets:** satellite `.did` adds `app_list_market_translations_for_locales` (additive query).

### Features

* **analytics:** track inbox notification opens ([#896](https://github.com/AntonioVentilii/vici-app/issues/896)) ([bcaacfe](https://github.com/AntonioVentilii/vici-app/commit/bcaacfe39b38c9141333df0747c39b25c9965861))
* **arena:** aggregate like-received notifications per call ([#895](https://github.com/AntonioVentilii/vici-app/issues/895)) ([238285c](https://github.com/AntonioVentilii/vici-app/commit/238285c0cc5aea76161f2048ab7b01ff1e94cce9))
* **arena:** like-count rollup + admin recompute ([#897](https://github.com/AntonioVentilii/vici-app/issues/897)) ([d05343c](https://github.com/AntonioVentilii/vici-app/commit/d05343ce10dd06617f543aeb937cc5b06689af37))
* **leagues:** collapse owner/admin role chips to initials on mobile ([#898](https://github.com/AntonioVentilii/vici-app/issues/898)) ([abaf3d5](https://github.com/AntonioVentilii/vici-app/commit/abaf3d5263fd2b3018a6587d03011f4e489f9207))
* **leagues:** tap tooltip for the collapsed mobile role chip ([#901](https://github.com/AntonioVentilii/vici-app/issues/901)) ([04f390d](https://github.com/AntonioVentilii/vici-app/commit/04f390d3d9d12080ac10b53b9d9d2f1403cde6c8))
* **markets:** translate market metadata everywhere with a global language preference and per-item toggle ([#905](https://github.com/AntonioVentilii/vici-app/issues/905)) ([496b370](https://github.com/AntonioVentilii/vici-app/commit/496b370ecb1ce1762641b32ba9a40183b5db3bb7))


### Bug Fixes

* **arena:** surface incoming league challenges in the Battles inbox ([#903](https://github.com/AntonioVentilii/vici-app/issues/903)) ([e25cae9](https://github.com/AntonioVentilii/vici-app/commit/e25cae95047d4596beac049e8f3d657ebbe2d581))
* **flow:** enforce the daily swipe cap server-side ([#904](https://github.com/AntonioVentilii/vici-app/issues/904)) ([419b14c](https://github.com/AntonioVentilii/vici-app/commit/419b14c6db4544bae4c4cd12d695344a518e5d6a))
* **flow:** ignore the entry-dismiss tap so the first card doesn't flip ([#899](https://github.com/AntonioVentilii/vici-app/issues/899)) ([ef1a605](https://github.com/AntonioVentilii/vici-app/commit/ef1a605e826481dc00f5011ec1f95fe097e7a7b2))


### Code Refactoring

* **ui:** extract NestedButton for tap targets nested in clickable rows ([#902](https://github.com/AntonioVentilii/vici-app/issues/902)) ([e2fd0d1](https://github.com/AntonioVentilii/vici-app/commit/e2fd0d11af3e2f68512ceadd595f384dffa49c94))

## [0.1.17](https://github.com/AntonioVentilii/vici-app/compare/v0.1.16...v0.1.17) (2026-06-15)


### Features

* **arena:** notify the author when their call is liked ([#894](https://github.com/AntonioVentilii/vici-app/issues/894)) ([97e484b](https://github.com/AntonioVentilii/vici-app/commit/97e484b0be05ee68d1e9730d0e3c63e6c32668c4))
* **arena:** persist friend-feed likes with counts ([#891](https://github.com/AntonioVentilii/vici-app/issues/891)) ([0e6c88f](https://github.com/AntonioVentilii/vici-app/commit/0e6c88f5bb0ca6104ff96db940201d8a6a960920))


### Bug Fixes

* **app:** center the auth-hydration loader to match the boot spinner ([#886](https://github.com/AntonioVentilii/vici-app/issues/886)) ([196ab5e](https://github.com/AntonioVentilii/vici-app/commit/196ab5e228dff86d2c0d089f37fa996a0c450394))
* **leagues:** rank members by accuracy consistently everywhere ([#893](https://github.com/AntonioVentilii/vici-app/issues/893)) ([b4a450b](https://github.com/AntonioVentilii/vici-app/commit/b4a450b421512755a9ef385cc7731ac84a4c2e2a))
* **markets:** correct 2026 World Cup deck resolutions and expiry times ([#892](https://github.com/AntonioVentilii/vici-app/issues/892)) ([c3f5c15](https://github.com/AntonioVentilii/vici-app/commit/c3f5c15af291532d9df324cd6820e0ce380a120f))
* **ui:** align the YOU badge to the role badges via the shared Badge component ([#887](https://github.com/AntonioVentilii/vici-app/issues/887)) ([93276e3](https://github.com/AntonioVentilii/vici-app/commit/93276e377429f47d7ac898611ad59864d04b31a9))


### Documentation

* **spec:** draft friend-feed like persistence + like-received notification specs ([#890](https://github.com/AntonioVentilii/vici-app/issues/890)) ([4738a4c](https://github.com/AntonioVentilii/vici-app/commit/4738a4cf5ce7eb702c72ba0a2a84646f1a388a2f))


### Code Refactoring

* **ui:** replace LoadingSpinner's misleading center prop with inlinePad ([#889](https://github.com/AntonioVentilii/vici-app/issues/889)) ([45e0c44](https://github.com/AntonioVentilii/vici-app/commit/45e0c44fb021bea4166fd39b86438418eddc8af3))

## [0.1.16](https://github.com/AntonioVentilii/vici-app/compare/v0.1.15...v0.1.16) (2026-06-14)


### Features

* **leagues:** league invite implies a friend invite ([#879](https://github.com/AntonioVentilii/vici-app/issues/879)) ([93568bb](https://github.com/AntonioVentilii/vici-app/commit/93568bbf4dff3f1177dc50177c134aba504ef0ec))
* **markets:** show translated market metadata with an original-language toggle ([#883](https://github.com/AntonioVentilii/vici-app/issues/883)) ([a40bf90](https://github.com/AntonioVentilii/vici-app/commit/a40bf90e15d8b3ab699b9a738d226bf12e50d741))
* **worlds:** base the all-time leaderboard on members' real lifetime stats ([#884](https://github.com/AntonioVentilii/vici-app/issues/884)) ([5a33662](https://github.com/AntonioVentilii/vici-app/commit/5a336620abc15d9c381ae5de8a6701f14ce19498))


### Bug Fixes

* **leagues:** surface incoming battle challenges and fix the recipient-side copy ([#882](https://github.com/AntonioVentilii/vici-app/issues/882)) ([ae5b655](https://github.com/AntonioVentilii/vici-app/commit/ae5b6559e6bfbf06f2c52c8cb5822fbef20cb3d7))
* **referral:** retry the invite friendship instead of dropping it on a transient failure ([#881](https://github.com/AntonioVentilii/vici-app/issues/881)) ([b14b70a](https://github.com/AntonioVentilii/vici-app/commit/b14b70a368c2a79fd2b05a7332346798432d17b1))

## [0.1.15](https://github.com/AntonioVentilii/vici-app/compare/v0.1.14...v0.1.15) (2026-06-14)


### Features

* **leagues:** rank the league leaderboard by accuracy + role/YOU badges ([#878](https://github.com/AntonioVentilii/vici-app/issues/878)) ([c0056c2](https://github.com/AntonioVentilii/vici-app/commit/c0056c2e251566b4ff961f7af1d7eea05b632080))

## [0.1.14](https://github.com/AntonioVentilii/vici-app/compare/v0.1.13...v0.1.14) (2026-06-14)


### Features

* **markets:** translate deck-2026 markets into all live locales ([#873](https://github.com/AntonioVentilii/vici-app/issues/873)) ([047ed56](https://github.com/AntonioVentilii/vici-app/commit/047ed569444681e8d455cf93e6463b952d22691a))
* **satellite:** allow market creators to write translations ([#876](https://github.com/AntonioVentilii/vici-app/issues/876)) ([1d722c7](https://github.com/AntonioVentilii/vici-app/commit/1d722c7c440c9b8f636e54422940cad24ba73526))


### Bug Fixes

* **markets:** show odds skeleton instead of a 50% placeholder while books load ([#875](https://github.com/AntonioVentilii/vici-app/issues/875)) ([643d1ee](https://github.com/AntonioVentilii/vici-app/commit/643d1eed62e6b0954ed056abb69b1d2c92ff19b5))
* **onboarding:** persist picked handle on in-place sign-in handoff ([#872](https://github.com/AntonioVentilii/vici-app/issues/872)) ([8ff1c54](https://github.com/AntonioVentilii/vici-app/commit/8ff1c54ff77e8183baaec1f629fa88126f15889d))
* **profile:** hold invite CTA with a pulse until referral code lands ([#874](https://github.com/AntonioVentilii/vici-app/issues/874)) ([08b69a3](https://github.com/AntonioVentilii/vici-app/commit/08b69a36004c30c1af72461dc9d21a092eaa7745))


### Documentation

* **ai:** VXP economy governing doc + reconciliation protocol ([#870](https://github.com/AntonioVentilii/vici-app/issues/870)) ([0fff204](https://github.com/AntonioVentilii/vici-app/commit/0fff2041d7dcf9ca976294916dddda17caa440a6))


### Tests

* **e2e:** rebuild the Playwright suite against the current app surface ([#869](https://github.com/AntonioVentilii/vici-app/issues/869)) ([04a20d6](https://github.com/AntonioVentilii/vici-app/commit/04a20d672c04d8f6db5c02d420c45cee37e76270))

## [0.1.13](https://github.com/AntonioVentilii/vici-app/compare/v0.1.12...v0.1.13) (2026-06-13)


### Bug Fixes

* **transactions:** anchor running balance on total holdings ([#868](https://github.com/AntonioVentilii/vici-app/issues/868)) ([dc8003d](https://github.com/AntonioVentilii/vici-app/commit/dc8003d8531e72d4f7fa9b97960610fa3ffb7d79))


### Miscellaneous Chores

* **github-actions:** bump actions/checkout from 6.0.2 to 6.0.3 ([#853](https://github.com/AntonioVentilii/vici-app/issues/853)) ([6ddaf4d](https://github.com/AntonioVentilii/vici-app/commit/6ddaf4dfb76cee6b91b46dc81d4de9c51d91b8b2))
* **github-actions:** bump googleapis/release-please-action from 66fbfe9439cb7a3660ecdc00d42573ef0bd00764 to 0b6b3fc0186a2f7118bfd88fab9ea481e1839504 ([#852](https://github.com/AntonioVentilii/vici-app/issues/852)) ([eaebdf6](https://github.com/AntonioVentilii/vici-app/commit/eaebdf65b7fea24847914c8f5b506b86415c73c9))

## [0.1.12](https://github.com/AntonioVentilii/vici-app/compare/v0.1.11...v0.1.12) (2026-06-13)


### Bug Fixes

* **dash:** correct prediction stakes and balances in transaction history ([#864](https://github.com/AntonioVentilii/vici-app/issues/864)) ([3d2435a](https://github.com/AntonioVentilii/vici-app/commit/3d2435ad41eb473cd2667e04c75f7eff4f18e7f3))


### Miscellaneous Chores

* **npm-deps-dev:** bump @sveltejs/kit from 2.61.1 to 2.63.0 ([#859](https://github.com/AntonioVentilii/vici-app/issues/859)) ([bb759b7](https://github.com/AntonioVentilii/vici-app/commit/bb759b75f0fd28f961761c9895ce173039500e44))
* **npm-deps-dev:** bump @types/node from 25.8.0 to 25.9.2 ([#856](https://github.com/AntonioVentilii/vici-app/issues/856)) ([640d499](https://github.com/AntonioVentilii/vici-app/commit/640d4991713525a7d7492748f25a51e29372e6bf))
* **npm-deps-dev:** bump eslint-plugin-prettier from 5.5.5 to 5.5.6 ([#855](https://github.com/AntonioVentilii/vici-app/issues/855)) ([0106fac](https://github.com/AntonioVentilii/vici-app/commit/0106facfe20b4d4addbc86735dba6052a9da99a5))
* **npm-deps-dev:** bump prettier-plugin-svelte from 4.0.1 to 4.1.0 ([#862](https://github.com/AntonioVentilii/vici-app/issues/862)) ([d86d218](https://github.com/AntonioVentilii/vici-app/commit/d86d218c78f7e7b46e6e02763230f49c1ce99d73))
* **npm-deps-dev:** bump string.prototype.trim from 1.2.10 to 1.2.11 ([#863](https://github.com/AntonioVentilii/vici-app/issues/863)) ([eac75c5](https://github.com/AntonioVentilii/vici-app/commit/eac75c5c5d143fe303c04e955c865fb0dce43e05))
* **npm-deps-dev:** bump string.prototype.trimend from 1.0.9 to 1.0.10 ([#857](https://github.com/AntonioVentilii/vici-app/issues/857)) ([d148f76](https://github.com/AntonioVentilii/vici-app/commit/d148f76909bf2260219c452e5d5ebc32ee8cb24c))
* **npm-deps-dev:** bump svelte from 5.55.9 to 5.56.2 ([#860](https://github.com/AntonioVentilii/vici-app/issues/860)) ([6978b0b](https://github.com/AntonioVentilii/vici-app/commit/6978b0b143b1d11a4bce596993293f69b86e6647))
* **npm-deps-dev:** bump typed-array-length from 1.0.7 to 1.0.8 ([#858](https://github.com/AntonioVentilii/vici-app/issues/858)) ([439ce5f](https://github.com/AntonioVentilii/vici-app/commit/439ce5f47b6919614293e29b2556d5051d7c5e8a))
* **npm-deps:** bump idb-keyval from 6.2.4 to 6.2.5 ([#861](https://github.com/AntonioVentilii/vici-app/issues/861)) ([faa7536](https://github.com/AntonioVentilii/vici-app/commit/faa75367a8fc147d86c9b299fdca9477076b0455))

## [0.1.11](https://github.com/AntonioVentilii/vici-app/compare/v0.1.10...v0.1.11) (2026-06-13)


### Bug Fixes

* **flow:** map clearing trade errors to friendly messages ([#850](https://github.com/AntonioVentilii/vici-app/issues/850)) ([48384a7](https://github.com/AntonioVentilii/vici-app/commit/48384a7dc1892a8a1fa6842c82cdabdc73601282))

## [0.1.10](https://github.com/AntonioVentilii/vici-app/compare/v0.1.9...v0.1.10) (2026-06-13)


### Features

* **dash:** transaction history page behind the holdings sheet ([#847](https://github.com/AntonioVentilii/vici-app/issues/847)) ([7b5807e](https://github.com/AntonioVentilii/vici-app/commit/7b5807e9b2950a8538de181020a2a79e81245798))


### Bug Fixes

* **flow:** stop the first-call beat replaying on every swipe ([#848](https://github.com/AntonioVentilii/vici-app/issues/848)) ([c0a1ee8](https://github.com/AntonioVentilii/vici-app/commit/c0a1ee822055203a1ad2d65deb92f1b379c03413))
* **market:** make 'Top predictors here' real per-market data ([#843](https://github.com/AntonioVentilii/vici-app/issues/843)) ([1096bae](https://github.com/AntonioVentilii/vici-app/commit/1096bae84e7c1a1a61fcffa540e9e3064ae37b26))
* **ui:** stop bottom sheets clipping glows at the side inset ([#845](https://github.com/AntonioVentilii/vici-app/issues/845)) ([c1a7824](https://github.com/AntonioVentilii/vici-app/commit/c1a78241d8bde30503c672a2540049da7e5305d9))


### Miscellaneous Chores

* **npm-deps:** bump esbuild, vite and @sveltejs/vite-plugin-svelte ([#849](https://github.com/AntonioVentilii/vici-app/issues/849)) ([424af76](https://github.com/AntonioVentilii/vici-app/commit/424af762264b788642753625340af366d16fb71f))

## [0.1.9](https://github.com/AntonioVentilii/vici-app/compare/v0.1.8...v0.1.9) (2026-06-12)


### Features

* **arena:** tap-to-like reaction on the friend activity feed ([#825](https://github.com/AntonioVentilii/vici-app/issues/825)) ([f9ef39c](https://github.com/AntonioVentilii/vici-app/commit/f9ef39cd2e5dc713e3f8ea06b2416807884b1e66))


### Bug Fixes

* **admin:** require confirmation before resolving a market ([#840](https://github.com/AntonioVentilii/vici-app/issues/840)) ([25ba493](https://github.com/AntonioVentilii/vici-app/commit/25ba493c856714a55bb0f5d5e1af19ab1abc1645))
* **arena:** slide the standing hero between scopes like a carousel ([#837](https://github.com/AntonioVentilii/vici-app/issues/837)) ([373835a](https://github.com/AntonioVentilii/vici-app/commit/373835a11de7b136efdb881719f8c072d7bfc2ec))
* **arena:** source friends-tab accuracy from live clearing standings ([#833](https://github.com/AntonioVentilii/vici-app/issues/833)) ([ce808c3](https://github.com/AntonioVentilii/vici-app/commit/ce808c3c34a10b0b6301ba330c4faa050e70b536))
* **arena:** typed add-friend outcomes with friendly errors and reject cooldown ([#838](https://github.com/AntonioVentilii/vici-app/issues/838)) ([2dc7f76](https://github.com/AntonioVentilii/vici-app/commit/2dc7f7681dd105a57d70e3432e9eaf4fa593fbe2))
* **dash:** align the stack-sheet referral figure with the credited-referrals rule ([#841](https://github.com/AntonioVentilii/vici-app/issues/841)) ([beb9dab](https://github.com/AntonioVentilii/vici-app/commit/beb9dab1990923aeeb369697d6bcc2c23a201717))
* **dash:** exclude resolved markets from the open calls list ([#836](https://github.com/AntonioVentilii/vici-app/issues/836)) ([79fab79](https://github.com/AntonioVentilii/vici-app/commit/79fab7956fd15d19728de9a5bde137920def33e4))
* **menagerie:** dock the achievement detail sheet to the viewport ([#834](https://github.com/AntonioVentilii/vici-app/issues/834)) ([f102590](https://github.com/AntonioVentilii/vici-app/commit/f10259003b2e97f80a2f765a916cc48c90339734))


### Documentation

* **ai:** require analytics analysis and issue linkage in every spec ([#830](https://github.com/AntonioVentilii/vici-app/issues/830)) ([790b5a7](https://github.com/AntonioVentilii/vici-app/commit/790b5a7d4129fd7d17b73818e2b6bea4632489d8))
* **ai:** separate open questions from pending decisions in specs ([#831](https://github.com/AntonioVentilii/vici-app/issues/831)) ([dad8aa9](https://github.com/AntonioVentilii/vici-app/commit/dad8aa9568c4092baaa0eed052f302cc5e8effaf))


### Miscellaneous Chores

* **lint:** ban direct null/undefined comparisons in favor of isNullish/nonNullish ([#828](https://github.com/AntonioVentilii/vici-app/issues/828)) ([a6eabe9](https://github.com/AntonioVentilii/vici-app/commit/a6eabe96feb0a3f4d5a4bd840532e77b93dcea5c))


### Code Refactoring

* **ui:** consolidate LocaleSheet and TradeModal onto the shared BottomSheet primitive ([#835](https://github.com/AntonioVentilii/vici-app/issues/835)) ([df12199](https://github.com/AntonioVentilii/vici-app/commit/df1219924eb507df4010afb79a109cedcb6ffd78))

## [0.1.8](https://github.com/AntonioVentilii/vici-app/compare/v0.1.7...v0.1.8) (2026-06-11)


### Documentation

* **ai:** require theme swaps and a copy-back channel in spec HTML mocks ([#823](https://github.com/AntonioVentilii/vici-app/issues/823)) ([7231f4c](https://github.com/AntonioVentilii/vici-app/commit/7231f4c593fd759fb6be41296d70b92f29375afb))

## [0.1.7](https://github.com/AntonioVentilii/vici-app/compare/v0.1.6...v0.1.7) (2026-06-11)


### Features

* **admin:** admin-only VXP treasury page with send / receive / history ([#819](https://github.com/AntonioVentilii/vici-app/issues/819)) ([4e6e09c](https://github.com/AntonioVentilii/vici-app/commit/4e6e09ce729bc24044d4b00f38b4ba9f0021faa5))


### Bug Fixes

* **admin:** tighten resolution container padding on mobile ([#822](https://github.com/AntonioVentilii/vici-app/issues/822)) ([95a0095](https://github.com/AntonioVentilii/vici-app/commit/95a00952537ee3344e6b3853f2b5e902f788e43c))
* **admin:** wrap overflowing resolution cards, surface the clause, add market search ([#820](https://github.com/AntonioVentilii/vici-app/issues/820)) ([a930156](https://github.com/AntonioVentilii/vici-app/commit/a93015683f202d226256f50e39ee42581d2f8c02))

## [0.1.6](https://github.com/AntonioVentilii/vici-app/compare/v0.1.5...v0.1.6) (2026-06-11)


### Features

* **dash:** open the holdings breakdown sheet from the day-0/day-1 balance card ([#813](https://github.com/AntonioVentilii/vici-app/issues/813)) ([2813ff8](https://github.com/AntonioVentilii/vici-app/commit/2813ff8ce51f3db58632cdb0219eeedbea7a2172))
* **frontend:** seed market cards from persisted last-known prices ([#808](https://github.com/AntonioVentilii/vici-app/issues/808)) ([42cad82](https://github.com/AntonioVentilii/vici-app/commit/42cad821d2984655bc5c24b568886156bc9470ac))


### Bug Fixes

* **dash:** pulse a placeholder dash over holdings figures until first load ([#811](https://github.com/AntonioVentilii/vici-app/issues/811)) ([707ac65](https://github.com/AntonioVentilii/vici-app/commit/707ac65e2da01226fa750c61c019920ec5dd02aa))
* **dash:** stop In-play flicker from wrong-domain query and persist last-known holdings ([#816](https://github.com/AntonioVentilii/vici-app/issues/816)) ([ccda15c](https://github.com/AntonioVentilii/vici-app/commit/ccda15c0a15b4e3b3c0c44a4b954acdd4f7c10b8))
* **frontend:** show friend-request accept/reject inline and confirm acceptance ([#809](https://github.com/AntonioVentilii/vici-app/issues/809)) ([1d0425d](https://github.com/AntonioVentilii/vici-app/commit/1d0425d55ddd52b37a71d1934ff3d5047c0cdda1))
* **i18n:** sync the active locale across open tabs via storage events ([#814](https://github.com/AntonioVentilii/vici-app/issues/814)) ([4ca2079](https://github.com/AntonioVentilii/vici-app/commit/4ca2079deeb167a6180206ca39c4429b29e2fc9a))


### Code Refactoring

* **leagues:** order privacy tiers most to least restrictive ([#815](https://github.com/AntonioVentilii/vici-app/issues/815)) ([1d664fc](https://github.com/AntonioVentilii/vici-app/commit/1d664fc935833197e50596ba59ac0088fc61025c))

## [0.1.5](https://github.com/AntonioVentilii/vici-app/compare/v0.1.4...v0.1.5) (2026-06-11)


### Bug Fixes

* **arena:** stop the standing-hero cache effect from self-triggering and freezing /arena ([#807](https://github.com/AntonioVentilii/vici-app/issues/807)) ([2b7723e](https://github.com/AntonioVentilii/vici-app/commit/2b7723ea5d74c5bdad84a27f3a51689d437adc59))
* **frontend:** localize country names via Intl.DisplayNames ([#805](https://github.com/AntonioVentilii/vici-app/issues/805)) ([4ff4818](https://github.com/AntonioVentilii/vici-app/commit/4ff4818f45c0747b22962075dc1f1071c3e82d39))

## [0.1.4](https://github.com/AntonioVentilii/vici-app/compare/v0.1.3...v0.1.4) (2026-06-11)


### Features

* **menagerie:** light up Octopus from a persisted best-upset consensus ([#794](https://github.com/AntonioVentilii/vici-app/issues/794)) ([0fb53ae](https://github.com/AntonioVentilii/vici-app/commit/0fb53ae52ae574a200985e1ffd6797175ee47650))
* **menagerie:** light up Raven from the persisted contrarian-wins counter ([#793](https://github.com/AntonioVentilii/vici-app/issues/793)) ([549a0fb](https://github.com/AntonioVentilii/vici-app/commit/549a0fb29d10201e633a6f0f8671e7a675983f3b))
* **menagerie:** persist a cold-streak comeback tally for Honey Badger ([#796](https://github.com/AntonioVentilii/vici-app/issues/796)) ([9e97282](https://github.com/AntonioVentilii/vici-app/commit/9e9728256c69d5b4466d510a1116aa1c3cc13154))
* **menagerie:** persist league-life milestones and light up Bee ([#799](https://github.com/AntonioVentilii/vici-app/issues/799)) ([f5a848f](https://github.com/AntonioVentilii/vici-app/commit/f5a848fbd648aede4fc386fcdd3634feb969a47e))
* **menagerie:** persist winning-category breadth for Magpie ([#797](https://github.com/AntonioVentilii/vici-app/issues/797)) ([d3c7f42](https://github.com/AntonioVentilii/vici-app/commit/d3c7f42724fafde9aa8456ffe28da038d188375e))
* **menagerie:** resolve Goat from the full-ranking self-rank query ([#800](https://github.com/AntonioVentilii/vici-app/issues/800)) ([4f1b060](https://github.com/AntonioVentilii/vici-app/commit/4f1b0607a480c0573494907c0a34d5ac6e8957ce))
* **menagerie:** track the longest win run and feed Snake its true signal ([#795](https://github.com/AntonioVentilii/vici-app/issues/795)) ([73cd882](https://github.com/AntonioVentilii/vici-app/commit/73cd8824b8f969fa07ab3005e066afb0234c46ba))
* **satellite:** add getMyBattleStats and count bouts won server-side ([#804](https://github.com/AntonioVentilii/vici-app/issues/804)) ([ad429ab](https://github.com/AntonioVentilii/vici-app/commit/ad429abbc2ddd74fa855cef8a1f0ce846a4ecfe8))


### Bug Fixes

* **avatar:** connect the neck to the shoulders ([#791](https://github.com/AntonioVentilii/vici-app/issues/791)) ([5dc7a97](https://github.com/AntonioVentilii/vici-app/commit/5dc7a9712d95a90ca58e9720d2ae75befa352588))
* **frontend:** execute market orders at the stake-derived quantity ([#801](https://github.com/AntonioVentilii/vici-app/issues/801)) ([6e16153](https://github.com/AntonioVentilii/vici-app/commit/6e16153b151f96756d3a4ef9985c786c2f290b00))
* **frontend:** gate Flow swipes on spendable balance and roll back failed calls ([#798](https://github.com/AntonioVentilii/vici-app/issues/798)) ([a8ede63](https://github.com/AntonioVentilii/vici-app/commit/a8ede63fe7587cadd6e2435c2efedb65b82b7ef5))


### Miscellaneous Chores

* Update ICDC declarations ([aaaee08](https://github.com/AntonioVentilii/vici-app/commit/aaaee0850daac8b8680ef698bbfe8d67d269d772))

## [0.1.3](https://github.com/AntonioVentilii/vici-app/compare/v0.1.2...v0.1.3) (2026-06-11)


### Features

* **analytics:** emit flow_session_started / flow_completed / flow_abandoned ([#775](https://github.com/AntonioVentilii/vici-app/issues/775)) ([db0937d](https://github.com/AntonioVentilii/vici-app/commit/db0937d5c685c19601ca1ed8d0155e6aa09fc51c))
* **arena:** cache standing hero + cold-load skeleton ([#774](https://github.com/AntonioVentilii/vici-app/issues/774)) ([1ad6470](https://github.com/AntonioVentilii/vici-app/commit/1ad6470bb6e1d5de1d9072bba10bf27fd13e6d09))
* **frontend:** raise the friend-recommended leagues row cap to 5 ([#790](https://github.com/AntonioVentilii/vici-app/issues/790)) ([40de289](https://github.com/AntonioVentilii/vici-app/commit/40de289606de15506153f80c1abdf0c2d824f6f6))
* **frontend:** show a branded maintenance overlay while the satellite deploys ([#784](https://github.com/AntonioVentilii/vici-app/issues/784)) ([eb00fcf](https://github.com/AntonioVentilii/vici-app/commit/eb00fcf9e2b9e2fface7c7c0fc8683add2912494))
* **frontend:** simplify trade lines in the activity feed ([#789](https://github.com/AntonioVentilii/vici-app/issues/789)) ([1e1b184](https://github.com/AntonioVentilii/vici-app/commit/1e1b184f821187fe3cda2afdda9c15f76f971a54))


### Bug Fixes

* **avatar:** surface the in-flight save instead of a mute disabled button ([#786](https://github.com/AntonioVentilii/vici-app/issues/786)) ([c198260](https://github.com/AntonioVentilii/vici-app/commit/c198260f422196028ed3972d72d9d3b4fa7dbc66))
* **frontend:** derive market resolution from clearing instead of the bounded activity log ([#788](https://github.com/AntonioVentilii/vici-app/issues/788)) ([751859b](https://github.com/AntonioVentilii/vici-app/commit/751859b1f4ff91969e1c5e6deb72f63c680bca22))
* **frontend:** drop the dead boot-loader CSS and text for the shared spinner ([#778](https://github.com/AntonioVentilii/vici-app/issues/778)) ([5b8b60c](https://github.com/AntonioVentilii/vici-app/commit/5b8b60c7cdedef3883cb082e826ee11f0f02479a))
* **profile:** render users' saved avatars for everyone, not just themselves ([#787](https://github.com/AntonioVentilii/vici-app/issues/787)) ([8ce10a8](https://github.com/AntonioVentilii/vici-app/commit/8ce10a8f0425fb8c71a97cacede67c99ec965c47))
* **social:** show the daily streak on leaderboard, friends, and league surfaces ([#782](https://github.com/AntonioVentilii/vici-app/issues/782)) ([08d8b14](https://github.com/AntonioVentilii/vici-app/commit/08d8b1461ead7b066a9967670b7f190bf57da978))


### Documentation

* **ai:** add spec-driven development workflow and living PRODUCT.md ([#780](https://github.com/AntonioVentilii/vici-app/issues/780)) ([cd999fa](https://github.com/AntonioVentilii/vici-app/commit/cd999fae3375d360e443e11f71b781f456b10722))
* **ai:** tighten PR-body style rules and add code-comment policy ([#781](https://github.com/AntonioVentilii/vici-app/issues/781)) ([dd62a52](https://github.com/AntonioVentilii/vici-app/commit/dd62a52eaa7e6ac41014db4bed12e913ad585222))


### Styles

* **frontend:** redesign LoadingSpinner as the branded laurel ring ([#777](https://github.com/AntonioVentilii/vici-app/issues/777)) ([708e541](https://github.com/AntonioVentilii/vici-app/commit/708e541cfc92e94d62bd86b93d2fb7ce39474454))


### Code Refactoring

* **frontend:** move categoryLabel to a frontend-only market-tags util ([#785](https://github.com/AntonioVentilii/vici-app/issues/785)) ([5c1296a](https://github.com/AntonioVentilii/vici-app/commit/5c1296a205fbcd1412464163c197cd5b48efc0d4))
* **frontend:** replace hand-rolled spinner rings with LoadingSpinner ([#779](https://github.com/AntonioVentilii/vici-app/issues/779)) ([b277a79](https://github.com/AntonioVentilii/vici-app/commit/b277a79855a81ac28a6761ef9b08a9bb758c3aae))


### Continuous Integration

* **deploy:** skip the satellite functions upgrade on frontend-only releases ([#783](https://github.com/AntonioVentilii/vici-app/issues/783)) ([c1c4fc7](https://github.com/AntonioVentilii/vici-app/commit/c1c4fc7704067fa1ba25965beadca631f2e48daa))

## [0.1.2](https://github.com/AntonioVentilii/vici-app/compare/v0.1.1...v0.1.2) (2026-06-10)


### Continuous Integration

* adjust concurrency ([dace200](https://github.com/AntonioVentilii/vici-app/commit/dace200c74772c81812f4d75ca513b3a1d88fc55))

## [0.1.1](https://github.com/AntonioVentilii/vici-app/compare/v0.1.0...v0.1.1) (2026-06-10)


### Bug Fixes

* **e2e:** bound networkidle wait + raise job timeout so artifacts upload ([#133](https://github.com/AntonioVentilii/vici-app/issues/133)) ([76883ea](https://github.com/AntonioVentilii/vici-app/commit/76883eaf838c404a09f290b6b74b8f61b4bf805e))


### Continuous Integration

* **release:** drop component prefix from release tags ([#769](https://github.com/AntonioVentilii/vici-app/issues/769)) ([2910272](https://github.com/AntonioVentilii/vici-app/commit/29102723f42fa2dbde06bd7ac3bd0672a20afdc9))

## [0.1.0](https://github.com/AntonioVentilii/vici-app/compare/vici-app-v0.0.10...vici-app-v0.1.0) (2026-06-10)


### ⚠ BREAKING CHANGES

* **satellite:** drop snake_case wire workaround (Vec now serialises camelCase) ([#581](https://github.com/AntonioVentilii/vici-app/issues/581))

### Features

* **account:** 'Pause 30 days' hibernation (delete-v2 PR2) ([#228](https://github.com/AntonioVentilii/vici-app/issues/228)) ([564ddbc](https://github.com/AntonioVentilii/vici-app/commit/564ddbc2ff40c9b9fd426266808c4c32849dd1d1))
* **account:** 6-step delete-account flow (delete-v2 PR4) ([#234](https://github.com/AntonioVentilii/vici-app/issues/234)) ([d64ca7b](https://github.com/AntonioVentilii/vici-app/commit/d64ca7b17bac6afc94c1afc89360ce139423aa2d))
* **account:** bring account-settings to design parity ([#300](https://github.com/AntonioVentilii/vici-app/issues/300)) ([b6d8d04](https://github.com/AntonioVentilii/vici-app/commit/b6d8d04d2aa7a6d09f47ba82eca143e850e27f6f))
* **account:** league transfer/delete resolution in delete flow (delete-v2 PR3) ([#229](https://github.com/AntonioVentilii/vici-app/issues/229)) ([3f789e7](https://github.com/AntonioVentilii/vici-app/commit/3f789e751ec045558f50c6e7826629819b86949f))
* **account:** recovery-on-return gate (delete-v2 PR5) ([#235](https://github.com/AntonioVentilii/vici-app/issues/235)) ([14052d4](https://github.com/AntonioVentilii/vici-app/commit/14052d441223911d262478ea97cab833e99efba1))
* **account:** soft-delete + 30-day recovery + admin sweep (delete-v2 PR1) ([#227](https://github.com/AntonioVentilii/vici-app/issues/227)) ([e2ea021](https://github.com/AntonioVentilii/vici-app/commit/e2ea0217706f692ff62d7c89c64ad6476781a480))
* **admin:** search principals by handle on /admin/access ([#576](https://github.com/AntonioVentilii/vici-app/issues/576)) ([4f4bfbd](https://github.com/AntonioVentilii/vici-app/commit/4f4bfbdd3ebed46c1707330d1bec85a17f8b0dcd))
* **affiliations:** cache Worlds affiliations stale-while-revalidate ([#331](https://github.com/AntonioVentilii/vici-app/issues/331)) ([6dd4206](https://github.com/AntonioVentilii/vici-app/commit/6dd4206a457e925deadfe81886af1365d9ff9aa8))
* **album:** monthly-stats backend for sharpest-eye + bold-caller awards ([#286](https://github.com/AntonioVentilii/vici-app/issues/286)) ([05812d4](https://github.com/AntonioVentilii/vici-app/commit/05812d44ebff4062d48129e2f7d4c1343d810736))
* **album:** render full 9-award set with metallic medallions ([#290](https://github.com/AntonioVentilii/vici-app/issues/290)) ([b08cb2f](https://github.com/AntonioVentilii/vici-app/commit/b08cb2fe01c8a51b742b1deca151a4ea3873f8f9))
* **analytics:** event taxonomy (1/3) ([#587](https://github.com/AntonioVentilii/vici-app/issues/587)) ([7a0ca61](https://github.com/AntonioVentilii/vici-app/commit/7a0ca61ddba87e757dbaf643d37409463d77d456))
* **analytics:** FE track() client + starter instrumentation (3/3) ([#589](https://github.com/AntonioVentilii/vici-app/issues/589)) ([ff79bbc](https://github.com/AntonioVentilii/vici-app/commit/ff79bbcf02d76c4b2b094dcb9092ced50bb65f66))
* **analytics:** satellite capture + metrics query (2/3) ([#588](https://github.com/AntonioVentilii/vici-app/issues/588)) ([f2209a9](https://github.com/AntonioVentilii/vici-app/commit/f2209a9e3d5be0335b4bdfe42d174fbccb65e93e))
* **arena:** Arena social shell + Friends parity ([#293](https://github.com/AntonioVentilii/vici-app/issues/293)) ([c40cc1a](https://github.com/AntonioVentilii/vici-app/commit/c40cc1a594ab8b0698c290646927162c8cb0a24a))
* **arena:** Global/League/School overview strip in the hub ([#213](https://github.com/AntonioVentilii/vici-app/issues/213)) ([a01d979](https://github.com/AntonioVentilii/vici-app/commit/a01d97949e3b7c125c1f1f7447acff30ecfbe589))
* **arena:** swipe-only standing hero + single scoped Worlds battle card ([#646](https://github.com/AntonioVentilii/vici-app/issues/646)) ([6ce932d](https://github.com/AntonioVentilii/vici-app/commit/6ce932d3c87a2e4dd497e1e95095dc6622d3d001))
* **auth:** mode-aware passkey — register a named credential on sign-up ([#457](https://github.com/AntonioVentilii/vici-app/issues/457)) ([#474](https://github.com/AntonioVentilii/vici-app/issues/474)) ([d740d49](https://github.com/AntonioVentilii/vici-app/commit/d740d49cbbeb01004689576c25ac42bdeea8ad0e))
* **authn:** hide Internet Identity sign-in behind its visibility flag ([#526](https://github.com/AntonioVentilii/vici-app/issues/526)) ([ef12ce3](https://github.com/AntonioVentilii/vici-app/commit/ef12ce3287ed76bfec0a38f99e3202764de75610))
* **authn:** one-click Apple sign-in via Internet Identity OpenID ([#438](https://github.com/AntonioVentilii/vici-app/issues/438)) ([5c83aa9](https://github.com/AntonioVentilii/vici-app/commit/5c83aa965ef5c972edc8deb25a11f88498bcb9e2))
* **auth:** real Email sign-in — passkey-backed, persist the address ([#457](https://github.com/AntonioVentilii/vici-app/issues/457)) ([#475](https://github.com/AntonioVentilii/vici-app/issues/475)) ([8eec4d4](https://github.com/AntonioVentilii/vici-app/commit/8eec4d433919443c57401187fb8fe574eedc411e))
* **battles:** 'Start a battle' CTA on the intro card ([#217](https://github.com/AntonioVentilii/vici-app/issues/217)) ([cc588e9](https://github.com/AntonioVentilii/vici-app/commit/cc588e94b63a90bc2e6796f2f2124da7d849e522))
* **battles:** create-a-battle wizard + persistent start row ([#307](https://github.com/AntonioVentilii/vici-app/issues/307)) ([6cd50bd](https://github.com/AntonioVentilii/vici-app/commit/6cd50bd6575b43ba420623eefe2fe1ff1aa9fcf8))
* **battles:** scope/wager/trash-talk + opponent picker ([#357](https://github.com/AntonioVentilii/vici-app/issues/357)) ([4c49466](https://github.com/AntonioVentilii/vici-app/commit/4c494662e8218ebd3df2f59fa6cae87dba611ad5))
* **characters:** port mascot system to design parity ([#270](https://github.com/AntonioVentilii/vici-app/issues/270)) ([a9fdb67](https://github.com/AntonioVentilii/vici-app/commit/a9fdb678a5e36b933fae12962d7b6053eeca5af6))
* **contact:** anti-harvest email rendering (runtime-assembled, split mailto) ([#732](https://github.com/AntonioVentilii/vici-app/issues/732)) ([05b62b3](https://github.com/AntonioVentilii/vici-app/commit/05b62b31d89fe30099f14acb2f14f989b9f95430))
* **dash:** persist and surface longest streak ([#428](https://github.com/AntonioVentilii/vici-app/issues/428)) ([90ce16a](https://github.com/AntonioVentilii/vici-app/commit/90ce16a9bafb0c1e99b369463a1bb306f52ed002))
* **dash:** real Oracle best-call insight + rival from leaderboard ([#402](https://github.com/AntonioVentilii/vici-app/issues/402)) ([#466](https://github.com/AntonioVentilii/vici-app/issues/466)) ([7353e8b](https://github.com/AntonioVentilii/vici-app/commit/7353e8b07a96296db3f961ccdf971ea8b74e4450))
* **dash:** rebuild Dashboard as three glanceable zones ([#647](https://github.com/AntonioVentilii/vici-app/issues/647)) ([9dac4ab](https://github.com/AntonioVentilii/vici-app/commit/9dac4abdd04204999c5b8ad87b54cedd01d162b6))
* **dash:** resolve "Your rival" from the full ranking, not the top-50 slice ([#624](https://github.com/AntonioVentilii/vici-app/issues/624)) ([ce812f9](https://github.com/AntonioVentilii/vici-app/commit/ce812f9cc6adb46cadd68c2919fea73fc81f036a))
* **dash:** three-state dashboard (Day 0 / Day 1 / standard) ([#279](https://github.com/AntonioVentilii/vici-app/issues/279)) ([072ed19](https://github.com/AntonioVentilii/vici-app/commit/072ed19bb84faad96f436f4c7c811b2b1e8c79b1))
* **dash:** Today's goal resume card ([#362](https://github.com/AntonioVentilii/vici-app/issues/362)) ([54ae9c1](https://github.com/AntonioVentilii/vici-app/commit/54ae9c1220fa3b394af31b4bb86b2b0e5caf01e0))
* **dash:** World-Cup mode — hide by-category, swap rank tile to WC accuracy ([#199](https://github.com/AntonioVentilii/vici-app/issues/199)) ([b0167ad](https://github.com/AntonioVentilii/vici-app/commit/b0167ad99248fff4a2a11d491c15f2984a8572f6))
* **data:** 2026 markets seed deck + deploy-markets.sh util ([#260](https://github.com/AntonioVentilii/vici-app/issues/260)) ([59b1fc9](https://github.com/AntonioVentilii/vici-app/commit/59b1fc913be518625749608b6d75cfc863cde560))
* **delete:** align exit-signal reason buckets to canonical set ([#347](https://github.com/AntonioVentilii/vici-app/issues/347)) ([7af9f84](https://github.com/AntonioVentilii/vici-app/commit/7af9f84016ff90dcd9bd2ad9278f1859f1af4529))
* **economy:** achievement unlocks grant their XP value as real VXP ([#541](https://github.com/AntonioVentilii/vici-app/issues/541)) ([e3e83cd](https://github.com/AntonioVentilii/vici-app/commit/e3e83cdf38936a4522cc6d1f405f4c6714b8ce2b))
* **economy:** deflation-safe VXP — no per-swipe mint ([#349](https://github.com/AntonioVentilii/vici-app/issues/349)) ([97bb78a](https://github.com/AntonioVentilii/vici-app/commit/97bb78a1b7abb0cfdde4a2c0a7c19fe2a8ab1eb0))
* **economy:** one-time comeback restore for returning depleted users ([#545](https://github.com/AntonioVentilii/vici-app/issues/545)) ([4ab8e6c](https://github.com/AntonioVentilii/vici-app/commit/4ab8e6c97d303971440a1302c04f30e6563dedb3))
* **economy:** pay referral bonus on first prediction; drop monthly referral cap ([#539](https://github.com/AntonioVentilii/vici-app/issues/539)) ([f3c8291](https://github.com/AntonioVentilii/vici-app/commit/f3c8291445d675cd13bb5aea2c0772d9c4f891f3))
* **economy:** raise referral lifetime cap 30 → 1,000 ([#553](https://github.com/AntonioVentilii/vici-app/issues/553)) ([a3abaab](https://github.com/AntonioVentilii/vici-app/commit/a3abaabc642de639063da716928c4a153fcbc7a0))
* **flow-art:** per-market WC artwork — full coverage (all 717) ([#713](https://github.com/AntonioVentilii/vici-app/issues/713)) ([756b894](https://github.com/AntonioVentilii/vici-app/commit/756b894aa86de8111f6a4fdc19e429ec141e90ec))
* **flow-art:** per-market WC artwork — pilot (result + qualification templates) ([#711](https://github.com/AntonioVentilii/vici-app/issues/711)) ([1076378](https://github.com/AntonioVentilii/vici-app/commit/1076378dc67d4250e4fe7a246a0407a5029488a6))
* **flow-art:** player-prop card art (goal/booking/assist) for all 32 markets ([#750](https://github.com/AntonioVentilii/vici-app/issues/750)) ([020b6c2](https://github.com/AntonioVentilii/vici-app/commit/020b6c25572466bc8a65d7a31455aea0a724e9f1))
* **flow:** always show the stake ladder, drop the unlock gate ([#250](https://github.com/AntonioVentilii/vici-app/issues/250)) ([5c2fe22](https://github.com/AntonioVentilii/vici-app/commit/5c2fe22f830397966bd5ba3dd6b52544fcbfd29c))
* **flow:** auto-enter the entry beat + large centered swipe stamps ([#642](https://github.com/AntonioVentilii/vici-app/issues/642)) ([1fe4b92](https://github.com/AntonioVentilii/vici-app/commit/1fe4b9228ba7fc7aa5ed1039054b9aed0ea8a214))
* **flow:** back the deck card sparkline with real market history ([#579](https://github.com/AntonioVentilii/vici-app/issues/579)) ([03bb76b](https://github.com/AntonioVentilii/vici-app/commit/03bb76bc5eaf847e997c4606081911fe5adaa659))
* **flow:** boost the user's picked-country World Cup markets in the deck ([#704](https://github.com/AntonioVentilii/vici-app/issues/704)) ([548ca11](https://github.com/AntonioVentilii/vici-app/commit/548ca11c1e1a59f64f49eb0b4193c2b4e400b390))
* **flow:** card-back + stake-slider visual parity ([#246](https://github.com/AntonioVentilii/vici-app/issues/246)) ([11c90ff](https://github.com/AntonioVentilii/vici-app/commit/11c90ff3741f4c9ec9d3dbb2a6e2c98dd22b73ac))
* **flow:** card-front visual parity with design ([#247](https://github.com/AntonioVentilii/vici-app/issues/247)) ([0c10cf1](https://github.com/AntonioVentilii/vici-app/commit/0c10cf1846f657c5fe0b10c1eee852feea9836ee))
* **flow:** cold-load Oracle moment — in-slot skeleton, wobble Oracle, rotating copy ([#214](https://github.com/AntonioVentilii/vici-app/issues/214)) ([141aa50](https://github.com/AntonioVentilii/vici-app/commit/141aa50968fd165c6b49cac416423e79d8d6bd21))
* **flow:** complete WC front-card editorial context lines ([#685](https://github.com/AntonioVentilii/vici-app/issues/685)) ([437ab79](https://github.com/AntonioVentilii/vici-app/commit/437ab79ab07ab9a1450692b5a417bc3d2ce9cd72))
* **flow:** corner-anchored swipe stamps ([#413](https://github.com/AntonioVentilii/vici-app/issues/413)) ([1572bc5](https://github.com/AntonioVentilii/vici-app/commit/1572bc5fb544105e7eaccb55007387f161e6aacc))
* **flow:** end-of-session celebration + Push-to-15 overtime path ([#298](https://github.com/AntonioVentilii/vici-app/issues/298)) ([e058b21](https://github.com/AntonioVentilii/vici-app/commit/e058b2195691c01ae8f0110d8627c99a7fca48a5))
* **flow:** entry / while-you-were-away + ResolutionReveal ([#287](https://github.com/AntonioVentilii/vici-app/issues/287)) ([2697367](https://github.com/AntonioVentilii/vici-app/commit/2697367cbb78960d6688daed5cd00e5762b9f0a4))
* **flow:** gate stake ladder behind 50 lifetime calls ([#198](https://github.com/AntonioVentilii/vici-app/issues/198)) ([079cac0](https://github.com/AntonioVentilii/vici-app/commit/079cac01433aa8f51fb7f337d5cd513f6bcce780))
* **flow:** guided-mode FlowCard + animated CategoryGlyph motif ([#292](https://github.com/AntonioVentilii/vici-app/issues/292)) ([a7738c0](https://github.com/AntonioVentilii/vici-app/commit/a7738c0a6171553a04f287a447dd51b446329276))
* **flow:** in-Flow beat staging + per-swipe commit pop to design parity ([#278](https://github.com/AntonioVentilii/vici-app/issues/278)) ([9812ebe](https://github.com/AntonioVentilii/vici-app/commit/9812ebe4790117bc6e29bf1d7994ed2e46f2b487))
* **flow:** label end CTA by destination + confirm share fallback ([#369](https://github.com/AntonioVentilii/vici-app/issues/369)) ([ed130b7](https://github.com/AntonioVentilii/vici-app/commit/ed130b7088e9d7648898a0fabc6b3c280e7b5056))
* **flow:** land every authenticated session on Flow mode ([#421](https://github.com/AntonioVentilii/vici-app/issues/421)) ([206fcfc](https://github.com/AntonioVentilii/vici-app/commit/206fcfcff743f4af80abef42c4bd09ba9128b69c))
* **flow:** loading-state animation + copy parity ([#245](https://github.com/AntonioVentilii/vici-app/issues/245)) ([f62461b](https://github.com/AntonioVentilii/vici-app/commit/f62461b4c4ae7798a04ee4ea2c6c352c575cec2b))
* **flow:** motion engine v3 — pools, jitter, volume milestones, wildcard ([#272](https://github.com/AntonioVentilii/vici-app/issues/272)) ([8da40e1](https://github.com/AntonioVentilii/vici-app/commit/8da40e151396bf35b0123337f3f65fc45b0e0182))
* **flow:** open a shared market link onto that card first in the deck ([#709](https://github.com/AntonioVentilii/vici-app/issues/709)) ([0fc742c](https://github.com/AntonioVentilii/vici-app/commit/0fc742c70a474cbeb84f58d50c71ee4fbad57759))
* **flow:** persist per-user daily goal ([#259](https://github.com/AntonioVentilii/vici-app/issues/259)) ([9e90676](https://github.com/AntonioVentilii/vici-app/commit/9e90676d2728aa90a9698aa49dae79298783206c))
* **flow:** port card-back header + meta row to the prototype ([#252](https://github.com/AntonioVentilii/vici-app/issues/252)) ([f43b27f](https://github.com/AntonioVentilii/vici-app/commit/f43b27f9e5b0c9bc02fef3b487d42a267f23d842))
* **flow:** port the prior-call pill to the prototype ([#257](https://github.com/AntonioVentilii/vici-app/issues/257)) ([8b428df](https://github.com/AntonioVentilii/vici-app/commit/8b428df197f3f513af649caa22d49d0718a4e70b))
* **flow:** real friends-lean signal from clearing aggregate_lean ([#332](https://github.com/AntonioVentilii/vici-app/issues/332)) ([#393](https://github.com/AntonioVentilii/vici-app/issues/393)) ([422d3b8](https://github.com/AntonioVentilii/vici-app/commit/422d3b8ed65c03738f1c96527613e195ed5c9b51))
* **flow:** rebalance lifetime-milestone VXP ladder ([#367](https://github.com/AntonioVentilii/vici-app/issues/367)) ([e5134e1](https://github.com/AntonioVentilii/vici-app/commit/e5134e1a4bc8bb23534137307ef10bcf30e46745))
* **flow:** robust iOS Web Audio gesture-unlock ([#378](https://github.com/AntonioVentilii/vici-app/issues/378)) ([6a52733](https://github.com/AntonioVentilii/vici-app/commit/6a52733d95575e298330aa6253cf266043d29869))
* **flow:** server-side open-markets discovery (open = unexpired − settled) ([#384](https://github.com/AntonioVentilii/vici-app/issues/384)) ([aac8d8d](https://github.com/AntonioVentilii/vici-app/commit/aac8d8db94108dea251ab6a30300732d6f7ab17e))
* **flow:** share popover with shareable prediction card ([#302](https://github.com/AntonioVentilii/vici-app/issues/302)) ([9006c78](https://github.com/AntonioVentilii/vici-app/commit/9006c784e3ba0b000f2205fd69e8ef180d1dcf5b))
* **flow:** top-bar visual parity with design ([#248](https://github.com/AntonioVentilii/vici-app/issues/248)) ([858033e](https://github.com/AntonioVentilii/vici-app/commit/858033eff83841b2c958f38396e1090f0e656cff))
* **flow:** web-audio sound feedback for Flow swipes, beats, and summary ([#274](https://github.com/AntonioVentilii/vici-app/issues/274)) ([b2f1cb5](https://github.com/AntonioVentilii/vici-app/commit/b2f1cb5a89b52075665be003529fc23661a4e5b0))
* **header:** unify section/editorial headers, fix back + dead-button gaps ([#644](https://github.com/AntonioVentilii/vici-app/issues/644)) ([67b9be9](https://github.com/AntonioVentilii/vici-app/commit/67b9be9e785d5d63bf9f7419c067a21e60db3c42))
* **i18n:** add Spanish (Spain) es-ES locale ([#733](https://github.com/AntonioVentilii/vici-app/issues/733)) ([1171e33](https://github.com/AntonioVentilii/vici-app/commit/1171e33ae949420d1f51847c718202e44954429b))
* **i18n:** catch device locale on first visit, respect saved choice after ([#672](https://github.com/AntonioVentilii/vici-app/issues/672)) ([dd87855](https://github.com/AntonioVentilii/vici-app/commit/dd878559059ac634e5b4e9c3ce82cebcd70a5f50))
* **i18n:** drop the Suggested section from the locale picker ([#691](https://github.com/AntonioVentilii/vici-app/issues/691)) ([4707b94](https://github.com/AntonioVentilii/vici-app/commit/4707b9472ceea1f38c7ac687814bd66ccca9f90b))
* **i18n:** European Portuguese for the pt catalog ([#695](https://github.com/AntonioVentilii/vici-app/issues/695)) ([b964f53](https://github.com/AntonioVentilii/vici-app/commit/b964f53e4c6e767716f3eef18c8c1d38c72e8920))
* **i18n:** Japanese landing catalog (partial, falls back to English) ([#700](https://github.com/AntonioVentilii/vici-app/issues/700)) ([bdd3f19](https://github.com/AntonioVentilii/vici-app/commit/bdd3f19f7b1dde79e4a5fe145b7f3e80f36e8fd7))
* **i18n:** landing catalogs for Spanish LatAm variants (es-419, es-MX, es-AR) ([#686](https://github.com/AntonioVentilii/vici-app/issues/686)) ([63bb87b](https://github.com/AntonioVentilii/vici-app/commit/63bb87b73828497d5ed14591f6b09f49ab12f0e0))
* **i18n:** pt-BR catalog mirroring the Brazilian-voiced pt strings ([#687](https://github.com/AntonioVentilii/vici-app/issues/687)) ([ab74aad](https://github.com/AntonioVentilii/vici-app/commit/ab74aada9563527774f9ee69e3507bbd8d90704d))
* **i18n:** remove the AUTO badge from the language list ([#702](https://github.com/AntonioVentilii/vici-app/issues/702)) ([c908929](https://github.com/AntonioVentilii/vici-app/commit/c9089298dc166ea09b7a1bdd31da5962f99d4d89))
* **i18n:** structured locale registry with tiered fallback ([#684](https://github.com/AntonioVentilii/vici-app/issues/684)) ([89b8710](https://github.com/AntonioVentilii/vici-app/commit/89b871092acbf35d6c955f6f37f3ef548e584856))
* **i18n:** two-axis Language ▸ Region locale picker ([#688](https://github.com/AntonioVentilii/vici-app/issues/688)) ([3420946](https://github.com/AntonioVentilii/vici-app/commit/34209469fffe5acd0d9aabb1e123f33b853b1524))
* **i18n:** World Cup-themed invite / league / share-card copy ([#592](https://github.com/AntonioVentilii/vici-app/issues/592)) ([04800ec](https://github.com/AntonioVentilii/vici-app/commit/04800ecbf7e1211c461cb48a4cdb3954f6663ab8))
* **info:** refresh the help docs with real copy ([#735](https://github.com/AntonioVentilii/vici-app/issues/735)) ([9033bb4](https://github.com/AntonioVentilii/vici-app/commit/9033bb4ac3ff962646cec847dd3f4a85c81f5229))
* **info:** route Info/legal doc copy through i18n ([#296](https://github.com/AntonioVentilii/vici-app/issues/296)) ([241073b](https://github.com/AntonioVentilii/vici-app/commit/241073b1016514939fcfb9adb0eda9ca9a76cfae))
* **landing:** larger desktop locale popover + mobile bottom sheet ([#692](https://github.com/AntonioVentilii/vici-app/issues/692)) ([b25d6f2](https://github.com/AntonioVentilii/vici-app/commit/b25d6f2cffb5c33acdda0da7a99cb2cb9cab2086))
* **landing:** localize FAQ, calm ticker, reduced-motion guard ([#291](https://github.com/AntonioVentilii/vici-app/issues/291)) ([0aa4251](https://github.com/AntonioVentilii/vici-app/commit/0aa42519ce98e290d69b49280187570f7d2aed44))
* **landing:** real World-Cup caller count on the proof band (anonymous, with fallback) ([#663](https://github.com/AntonioVentilii/vici-app/issues/663)) ([87e2647](https://github.com/AntonioVentilii/vici-app/commit/87e26478d315d5c06afea206e7df51d186bb1c82))
* **landing:** rebuild welcome into a 7-section, conversion-first page ([#648](https://github.com/AntonioVentilii/vici-app/issues/648)) ([0e5a824](https://github.com/AntonioVentilii/vici-app/commit/0e5a824a67a24bbef51eff7b2edc0602d4f85cf8))
* **landing:** Sign in link in mobile nav; drop redundant onboarding switch ([#689](https://github.com/AntonioVentilii/vici-app/issues/689)) ([019d81f](https://github.com/AntonioVentilii/vici-app/commit/019d81f669816c522e1c7e83eb6d04cc2fcb9f52))
* **landing:** tappable WC favourites deep-link into onboarding ([#215](https://github.com/AntonioVentilii/vici-app/issues/215)) ([a0db46d](https://github.com/AntonioVentilii/vici-app/commit/a0db46d42f8f534046e3c858ab4feb94763a8e49))
* **leaderboard:** mini-profile sheet, friend add/remove, live-user row ([#271](https://github.com/AntonioVentilii/vici-app/issues/271)) ([f986ca9](https://github.com/AntonioVentilii/vici-app/commit/f986ca9a13c7aec507fe2801a428fda15df62935))
* **leagues:** "Friends are in" recommendations row ([#430](https://github.com/AntonioVentilii/vici-app/issues/430)) ([52099dc](https://github.com/AntonioVentilii/vici-app/commit/52099dc7b785dc0b5d568be84fe7f22c09c07a6b))
* **leagues:** 3-way privacy model (Open / Invite-only / Private) ([#473](https://github.com/AntonioVentilii/vici-app/issues/473)) ([4098e6d](https://github.com/AntonioVentilii/vici-app/commit/4098e6db6a9ae70a1b8ceaafaee5aba46e61d816))
* **leagues:** bring leagues surfaces to design parity ([#276](https://github.com/AntonioVentilii/vici-app/issues/276)) ([39ac5a2](https://github.com/AntonioVentilii/vici-app/commit/39ac5a25b2f6a987dc70895cfe9fdb97ef2d3b44))
* **leagues:** cache leagues stale-while-revalidate (no skeleton on re-entry) ([#328](https://github.com/AntonioVentilii/vici-app/issues/328)) ([817ee38](https://github.com/AntonioVentilii/vici-app/commit/817ee38fb9718fe83bf61e5553b45e8e66203366))
* **leagues:** copy invite with a share sentence, not just the link ([#242](https://github.com/AntonioVentilii/vici-app/issues/242)) ([0e60b34](https://github.com/AntonioVentilii/vici-app/commit/0e60b3483d5298c05da9a15d3da82e9fb377f5bf))
* **leagues:** emblem picker + persistence ([#356](https://github.com/AntonioVentilii/vici-app/issues/356)) ([07490f2](https://github.com/AntonioVentilii/vici-app/commit/07490f243a32531949d79f9d5265f9a9871d434c))
* **leagues:** let owners change a league's privacy after creation ([#754](https://github.com/AntonioVentilii/vici-app/issues/754)) ([a01b3c2](https://github.com/AntonioVentilii/vici-app/commit/a01b3c2bda9d1e7e67f4ff0f049be2c4374493a6))
* **leagues:** owner-set custom league image ([#379](https://github.com/AntonioVentilii/vici-app/issues/379)) ([499d3bb](https://github.com/AntonioVentilii/vici-app/commit/499d3bbec24cd38dbf646c46e02538a93a4f5cfc))
* **leagues:** owners can rename their league inline ([#364](https://github.com/AntonioVentilii/vici-app/issues/364)) ([66e50fb](https://github.com/AntonioVentilii/vici-app/commit/66e50fb9f37ad5e0fcc1c03e5e0cfc7afde7f42d))
* **leagues:** rank-forward cards + Start-or-join grid + detail rank block ([#645](https://github.com/AntonioVentilii/vici-app/issues/645)) ([a198401](https://github.com/AntonioVentilii/vici-app/commit/a19840151b61d24e80d1acca58a2daf67df54e84))
* **legal:** port the full Privacy Policy ([#726](https://github.com/AntonioVentilii/vici-app/issues/726)) ([46198a4](https://github.com/AntonioVentilii/vici-app/commit/46198a4075f5fd7b5cb4c35867edc81f526c84a4))
* **legal:** port the full Terms of Service ([#722](https://github.com/AntonioVentilii/vici-app/issues/722)) ([d831ae1](https://github.com/AntonioVentilii/vici-app/commit/d831ae16ba1112bc92555031be4ea62f0189301a))
* **legal:** port the Mexico and Brazil privacy notices ([#728](https://github.com/AntonioVentilii/vici-app/issues/728)) ([12d03a7](https://github.com/AntonioVentilii/vici-app/commit/12d03a7bf17c09633f66040b4c7d2165a77223df))
* **market-detail:** read-only by default behind a direct-trade flag ([#397](https://github.com/AntonioVentilii/vici-app/issues/397)) ([f02afc6](https://github.com/AntonioVentilii/vici-app/commit/f02afc6f26516898214e501a68002801b2319fa0))
* **market:** real price history + cold-start & resolved-state polish ([#385](https://github.com/AntonioVentilii/vici-app/issues/385)) ([39c02d0](https://github.com/AntonioVentilii/vici-app/commit/39c02d0d6143a5c181d371a556f64bce31630287))
* **market:** real time axis for the price sparkline + event markers ([#580](https://github.com/AntonioVentilii/vici-app/issues/580)) ([7927534](https://github.com/AntonioVentilii/vici-app/commit/79275343028842bccecf0a17af97f8d1fd238e66))
* **markets:** append 717 group-stage World Cup markets to the 2026 deck ([#668](https://github.com/AntonioVentilii/vici-app/issues/668)) ([a336258](https://github.com/AntonioVentilii/vici-app/commit/a336258c9b6951d2a67c46f0d24180e3b3648fe2))
* **markets:** bring market detail to design parity ([#308](https://github.com/AntonioVentilii/vici-app/issues/308)) ([f988488](https://github.com/AntonioVentilii/vici-app/commit/f98848804925db8acb97fab0d604f25b95965757))
* **markets:** bring Markets list to design parity ([#306](https://github.com/AntonioVentilii/vici-app/issues/306)) ([bc0462d](https://github.com/AntonioVentilii/vici-app/commit/bc0462da7a67522d01ceedc3c574a22de374b93e))
* **markets:** rebuild the board into sections + add the Beyond-the-Cup unlock gate ([#675](https://github.com/AntonioVentilii/vici-app/issues/675)) ([0f04bed](https://github.com/AntonioVentilii/vici-app/commit/0f04bed68928090caf7b2cc98e776c3f94457dee))
* **markets:** require resolution clause on market create + fork ([#665](https://github.com/AntonioVentilii/vici-app/issues/665)) ([00d84ac](https://github.com/AntonioVentilii/vici-app/commit/00d84ac90692b81f7fbf3f021e4b00fae3706646))
* **markets:** surface the resolution clause distinctly from description ([#667](https://github.com/AntonioVentilii/vici-app/issues/667)) ([2fb8eeb](https://github.com/AntonioVentilii/vici-app/commit/2fb8eeb1244c7cb2c3ed86c8064bdbe54e5c38c1))
* **markets:** temporarily surface only binary markets ([#266](https://github.com/AntonioVentilii/vici-app/issues/266)) ([dff9bea](https://github.com/AntonioVentilii/vici-app/commit/dff9bea39e46d10cb9e6c386ecd6fbc3c34db076))
* **markets:** World-Cup focus — WC default + 'More markets' collapse ([#200](https://github.com/AntonioVentilii/vici-app/issues/200)) ([c5792e9](https://github.com/AntonioVentilii/vici-app/commit/c5792e9ac11312ef673ec2f7f4a6d58ff33ea884))
* **markets:** World-Cup retention arc (wc-focus → bridge → open) ([#224](https://github.com/AntonioVentilii/vici-app/issues/224)) ([56fd442](https://github.com/AntonioVentilii/vici-app/commit/56fd442070e99f7caff4559ca4d4706b1e40c8df))
* **market:** time-scoped price chart via clearing OHLC candles ([#578](https://github.com/AntonioVentilii/vici-app/issues/578)) ([d64541e](https://github.com/AntonioVentilii/vici-app/commit/d64541e2f5626205525815cf9dd6f2200435f37e))
* **market:** true market-wide price-history sparkline ([#387](https://github.com/AntonioVentilii/vici-app/issues/387)) ([cbfa125](https://github.com/AntonioVentilii/vici-app/commit/cbfa1254ff25447fa1d4c6db8a860aac9bda328a))
* **menagerie:** animal-tier achievement system replaces the album ([#649](https://github.com/AntonioVentilii/vici-app/issues/649)) ([02475b3](https://github.com/AntonioVentilii/vici-app/commit/02475b3ef5d09f84aeeaab07525d4e8461efc3ad))
* **motion:** enlarge + enliven the in-gap character reward beat ([#361](https://github.com/AntonioVentilii/vici-app/issues/361)) ([1e2994e](https://github.com/AntonioVentilii/vici-app/commit/1e2994ec48540ad898629e5f06e49dae33077f88))
* **nav:** slide the desktop nav underline between links ([#268](https://github.com/AntonioVentilii/vici-app/issues/268)) ([261faeb](https://github.com/AntonioVentilii/vici-app/commit/261faebf3c7b0c6e86becd6e317a4ea0af88de62))
* **notifications:** bell, slide-in toast, kind-routed inbox ([#277](https://github.com/AntonioVentilii/vici-app/issues/277)) ([110968b](https://github.com/AntonioVentilii/vici-app/commit/110968b0b873e61de06e824628f67b4b3b538137))
* **notifications:** kind config, deep-linking, sections, swipe-to-dismiss ([#643](https://github.com/AntonioVentilii/vici-app/issues/643)) ([d37e85f](https://github.com/AntonioVentilii/vici-app/commit/d37e85f5684f9ab6b311713c2b54fe0a3913fc03))
* **onboarding:** bring FlowCoach to first-run parity ([#299](https://github.com/AntonioVentilii/vici-app/issues/299)) ([f11d265](https://github.com/AntonioVentilii/vici-app/commit/f11d2654b8a4cf020b44381ed26770749599c3b1))
* **onboarding:** guided FlowCard for the first call ([#301](https://github.com/AntonioVentilii/vici-app/issues/301)) ([f2a3d41](https://github.com/AntonioVentilii/vici-app/commit/f2a3d410530e7619a2911336a449e1dfc459ed5f))
* **onboarding:** match first-call card + WC artwork to reference design ([#189](https://github.com/AntonioVentilii/vici-app/issues/189)) ([4c836c8](https://github.com/AntonioVentilii/vici-app/commit/4c836c8fcbf5743f60d28d1ee57e095129cfb950))
* **onboarding:** port the full 5-phase gesture coach to the first-call card ([#424](https://github.com/AntonioVentilii/vici-app/issues/424)) ([c28eb78](https://github.com/AntonioVentilii/vici-app/commit/c28eb7857b071dade1ab48abadccee0778b4f312))
* **onboarding:** raise registration starter grant to 1,500 VXP ([#373](https://github.com/AntonioVentilii/vici-app/issues/373)) ([bc3a9a9](https://github.com/AntonioVentilii/vici-app/commit/bc3a9a96b93afdcaf140277673846e135b14a4c0))
* **portfolio:** bring Portfolio screen to design parity ([#305](https://github.com/AntonioVentilii/vici-app/issues/305)) ([d6e15a0](https://github.com/AntonioVentilii/vici-app/commit/d6e15a0782980deb077d0043f77235c843ccd7ec))
* **profile,leagues,market:** apply V1.5 fidelity follow-ups ([#403](https://github.com/AntonioVentilii/vici-app/issues/403)) ([f55766d](https://github.com/AntonioVentilii/vici-app/commit/f55766d6761e3c758568cc05f7233874098b90bf))
* **profile:** 30-day handle-change cooldown ([#358](https://github.com/AntonioVentilii/vici-app/issues/358)) ([918584a](https://github.com/AntonioVentilii/vici-app/commit/918584a52930b004e6a977214663dc3a9cc2c4c9))
* **profile:** Alma Mater verification pill + schoolStatus model ([#429](https://github.com/AntonioVentilii/vici-app/issues/429)) ([4915e1b](https://github.com/AntonioVentilii/vici-app/commit/4915e1ba5d3cc7abdaf72da0c14ee44d0df2d12e))
* **profile:** back league-founder + top-decile album awards with real data ([#280](https://github.com/AntonioVentilii/vici-app/issues/280)) ([cc46ce3](https://github.com/AntonioVentilii/vici-app/commit/cc46ce3f47db68eb70c37b7da8739d7a95742631))
* **profile:** capture provider email from OpenID sign-in ([#516](https://github.com/AntonioVentilii/vici-app/issues/516)) ([c6ffeb6](https://github.com/AntonioVentilii/vici-app/commit/c6ffeb6547ae018098a348baebdd7bd899e2fbad))
* **profile:** editable handle with 30-day change limit ([#275](https://github.com/AntonioVentilii/vici-app/issues/275)) ([f27bc24](https://github.com/AntonioVentilii/vici-app/commit/f27bc24424cf338283f810409de8866963bca894))
* **profile:** faceted avatar system with per-user editor and persistence ([#368](https://github.com/AntonioVentilii/vici-app/issues/368)) ([ae0a07c](https://github.com/AntonioVentilii/vici-app/commit/ae0a07c4586340bdde92856a7f8a0d04966cbd61))
* **profile:** tint affiliation chips + filled-slot icon in own palette ([#427](https://github.com/AntonioVentilii/vici-app/issues/427)) ([b9aaa1a](https://github.com/AntonioVentilii/vici-app/commit/b9aaa1a92f86b7376b7d5e27dcb47bacd7823c5e))
* **referral:** consume ?ref= share-link attribution ([#348](https://github.com/AntonioVentilii/vici-app/issues/348)) ([c1f9b51](https://github.com/AntonioVentilii/vici-app/commit/c1f9b518192571060bd6900e27f821ea6024a65c))
* **referral:** diminishing referrer reward with a hard cap ([#375](https://github.com/AntonioVentilii/vici-app/issues/375)) ([6ae7ab1](https://github.com/AntonioVentilii/vici-app/commit/6ae7ab1347f41b55a3e531fa190bb49dc8b3ba07))
* **satellite:** calibration recovery reward, remove dead comeback grant ([#380](https://github.com/AntonioVentilii/vici-app/issues/380)) ([ff2f249](https://github.com/AntonioVentilii/vici-app/commit/ff2f2490575691ccd36fbbfd1d12ffe40ea2f127))
* **satellite:** clearing-derived Executed-trade count helper ([#563](https://github.com/AntonioVentilii/vici-app/issues/563)) ([3f5e3fd](https://github.com/AntonioVentilii/vici-app/commit/3f5e3fd91d4ff2bd9666b922196dc3728a842c90))
* **satellite:** validate activities writes — bind each to its caller (anti-spoof) ([#548](https://github.com/AntonioVentilii/vici-app/issues/548)) ([b9eff1e](https://github.com/AntonioVentilii/vici-app/commit/b9eff1e799ba7ca821de76109941d10936af5659))
* **scripts:** bulk-set market translations from a deck JSON ([#707](https://github.com/AntonioVentilii/vici-app/issues/707)) ([4231f37](https://github.com/AntonioVentilii/vici-app/commit/4231f3722a00d331d848b53be99f3a18f1d3738a))
* **scripts:** tag-markets.sh — bulk market tagging from a deck ([#265](https://github.com/AntonioVentilii/vici-app/issues/265)) ([250574a](https://github.com/AntonioVentilii/vici-app/commit/250574a44f5d339d72e40a9751e9e4766919a66f))
* **settings:** bring delete-account flow to design parity ([#303](https://github.com/AntonioVentilii/vici-app/issues/303)) ([8747f27](https://github.com/AntonioVentilii/vici-app/commit/8747f27d2d09520cfd8b55a35e2cb4114854b6bd))
* **settings:** language sheet, sound toggle, drop session-length control ([#284](https://github.com/AntonioVentilii/vici-app/issues/284)) ([13c695e](https://github.com/AntonioVentilii/vici-app/commit/13c695e1bf9d9c640648602716f29bbbd1d901ad))
* **settings:** persist privacy/sharing preferences ([#355](https://github.com/AntonioVentilii/vici-app/issues/355)) ([7da61ef](https://github.com/AntonioVentilii/vici-app/commit/7da61ef7e30015dda8c4a3ca734230fd4b8dadb3))
* **settings:** surface the exact sign-in method from Juno's provider (closes [#457](https://github.com/AntonioVentilii/vici-app/issues/457)) ([#476](https://github.com/AntonioVentilii/vici-app/issues/476)) ([e19767e](https://github.com/AntonioVentilii/vici-app/commit/e19767ed0c2143ee9479cdf6baa6a71352f5caed))
* **signin:** bring sign-in shell to design parity ([#295](https://github.com/AntonioVentilii/vici-app/issues/295)) ([8539bea](https://github.com/AntonioVentilii/vici-app/commit/8539bea560a39eb7f0bb9e37205086d1e9d2fcc8))
* **standings:** per-window ranked standings (week/month/all-time, rank-delta, league + dash rank tiles) ([#398](https://github.com/AntonioVentilii/vici-app/issues/398)) ([e4aba42](https://github.com/AntonioVentilii/vici-app/commit/e4aba42a011830c56aba1195877aeeb36719cdbb))
* **standings:** real league rank-trend arrow + global/league percentile band ([#402](https://github.com/AntonioVentilii/vici-app/issues/402)) ([#465](https://github.com/AntonioVentilii/vici-app/issues/465)) ([51fda69](https://github.com/AntonioVentilii/vici-app/commit/51fda69909a3543830b5ef9db9164ecb5389d99e))
* **streak:** forgive one missed day in daily streak ([#366](https://github.com/AntonioVentilii/vici-app/issues/366)) ([034143b](https://github.com/AntonioVentilii/vici-app/commit/034143b7102f038e722cfdc9d7e20a685ee9652e))
* **tokens:** name large-radius/edge-spacing one-offs + document motion principle ([#641](https://github.com/AntonioVentilii/vici-app/issues/641)) ([ed8c574](https://github.com/AntonioVentilii/vici-app/commit/ed8c574cd16eb53c7837bd7ab5db0b36b65bff99))
* **ui:** deterministic generated avatars in seeded stacks ([#333](https://github.com/AntonioVentilii/vici-app/issues/333)) ([e15db03](https://github.com/AntonioVentilii/vici-app/commit/e15db0364e5f23c00992fec70a6e68efd5b493de))
* **ui:** generated default avatars for real users (seeded by principal) ([#340](https://github.com/AntonioVentilii/vici-app/issues/340)) ([c2cd316](https://github.com/AntonioVentilii/vici-app/commit/c2cd316d2d28cb9133955469b3ea62f30bf63005))
* **vxp:** add flow milestone and overtime award types + economy constants ([#562](https://github.com/AntonioVentilii/vici-app/issues/562)) ([fbda19b](https://github.com/AntonioVentilii/vici-app/commit/fbda19b1da9ba1613c73e5e8cb788d815b23152e))
* **vxp:** calibration recovery practice mode ([#381](https://github.com/AntonioVentilii/vici-app/issues/381)) ([57650a8](https://github.com/AntonioVentilii/vici-app/commit/57650a83f4b2148764ac4435cc9fc22b8e363a98))
* **wallet:** bring VXP balance surface to design parity ([#304](https://github.com/AntonioVentilii/vici-app/issues/304)) ([5107189](https://github.com/AntonioVentilii/vici-app/commit/5107189ff05df5947ff27f8a32ff130d4e9a7200))
* **wc:** gate World-Cup markets behind a hardcoded release schedule ([#705](https://github.com/AntonioVentilii/vici-app/issues/705)) ([004df83](https://github.com/AntonioVentilii/vici-app/commit/004df83f6952decb0744924d1f4596cb836164ad))
* **welcome:** drop 'See live markets' hero CTA ([#420](https://github.com/AntonioVentilii/vici-app/issues/420)) ([327db08](https://github.com/AntonioVentilii/vici-app/commit/327db08398a6dc58c1ac199037528dca8e79c801))
* **world-cup:** expose worldCupMode flag + archive gate for consumers ([#192](https://github.com/AntonioVentilii/vici-app/issues/192)) ([f2d2dfe](https://github.com/AntonioVentilii/vici-app/commit/f2d2dfedd59c2f6db44c753d164628368e4df056))
* **worlds:** 'Verify your school' CTA on the profile Alma Mater slot ([#525](https://github.com/AntonioVentilii/vici-app/issues/525)) ([e194e9f](https://github.com/AntonioVentilii/vici-app/commit/e194e9f6b39165e10cc90709627c3e8a83f0abd8))
* **worlds:** ~277-uni directory + region tabs + Near you (Pass-1) ([#218](https://github.com/AntonioVentilii/vici-app/issues/218)) ([776fa8c](https://github.com/AntonioVentilii/vici-app/commit/776fa8ccd3048c65cb3d71254f786b5fd9b5ca17))
* **worlds:** add Università Cattolica to the university roster ([#261](https://github.com/AntonioVentilii/vici-app/issues/261)) ([01e7a02](https://github.com/AntonioVentilii/vici-app/commit/01e7a025e29b8ead6a1bd6d422b492dedf574b6e))
* **worlds:** enable school-email verification (SCHOOL_PASS2_ENABLED) [deploy-gated] ([#504](https://github.com/AntonioVentilii/vici-app/issues/504)) ([8a880e6](https://github.com/AntonioVentilii/vici-app/commit/8a880e6c8e4815fd825ea9f3596609864cc7e460))
* **worlds:** institutional detail parity (Alma Mater / Citizen) ([#282](https://github.com/AntonioVentilii/vici-app/issues/282)) ([022a4d2](https://github.com/AntonioVentilii/vici-app/commit/022a4d2106656e8e1bfbffa9354deda5fe606ac9))
* **worlds:** per-affiliation member count + champion history ([#359](https://github.com/AntonioVentilii/vici-app/issues/359)) ([64c31e6](https://github.com/AntonioVentilii/vici-app/commit/64c31e64f8cf49e75f802fce440ac1ccd4062366))
* **worlds:** real school-email verification — 6-digit code via vici-courier ([#351](https://github.com/AntonioVentilii/vici-app/issues/351)) ([#500](https://github.com/AntonioVentilii/vici-app/issues/500)) ([cbeda5b](https://github.com/AntonioVentilii/vici-app/commit/cbeda5bd205dba9da66d53d1db7f1b6d3d08b31d))
* **worlds:** school-picker parity — fuzzy search, status badges, gated email verification ([#297](https://github.com/AntonioVentilii/vici-app/issues/297)) ([392b39d](https://github.com/AntonioVentilii/vici-app/commit/392b39da242f1e6b58ead733f8f231e24b327168))


### Bug Fixes

* **a11y:** gate remaining animations behind prefers-reduced-motion ([#343](https://github.com/AntonioVentilii/vici-app/issues/343)) ([f9a9be3](https://github.com/AntonioVentilii/vici-app/commit/f9a9be3442643d2f71d0ff61c84dea8ae8b07e26))
* **account:** reconcile sign-in method copy ([#363](https://github.com/AntonioVentilii/vici-app/issues/363)) ([e09523c](https://github.com/AntonioVentilii/vici-app/commit/e09523c2d8e3ab11cbe9786012ba1d78f3c26e22))
* **affiliation-picker:** dock the CTA in a non-scrolling footer (closes [#486](https://github.com/AntonioVentilii/vici-app/issues/486)) ([#494](https://github.com/AntonioVentilii/vici-app/issues/494)) ([f4d3e4a](https://github.com/AntonioVentilii/vici-app/commit/f4d3e4adad732d11b57a2b920feb3155ac511532))
* **app:** keep AppMain test id present during auth-hydration loader ([#499](https://github.com/AntonioVentilii/vici-app/issues/499)) ([dff68f8](https://github.com/AntonioVentilii/vici-app/commit/dff68f8015f4d1ceab49feb521b55a9fca97797b))
* **app:** show a loader during auth hydration instead of a blank shell (closes [#482](https://github.com/AntonioVentilii/vici-app/issues/482)) ([#496](https://github.com/AntonioVentilii/vici-app/issues/496)) ([1d4b755](https://github.com/AntonioVentilii/vici-app/commit/1d4b75548417e03d0a7acac6045282ef2e4435d0))
* **arena,profile,avatar:** drop Arena title, trim Profile scroll tail, stronger avatar bob ([#674](https://github.com/AntonioVentilii/vici-app/issues/674)) ([e800014](https://github.com/AntonioVentilii/vici-app/commit/e800014c234571c7f45183ab70adafe42c649d23))
* **arena:** align tab content with the tab strip ([#225](https://github.com/AntonioVentilii/vici-app/issues/225)) ([f27abc5](https://github.com/AntonioVentilii/vici-app/commit/f27abc5129cc085eac7c23f9817b491cba241969))
* **arena:** friends h2h chip border + rank-num alignment ([#404](https://github.com/AntonioVentilii/vici-app/issues/404)) ([df9e14f](https://github.com/AntonioVentilii/vici-app/commit/df9e14fa18e79dfec02131c7881481349bde91e6))
* **arena:** guard points/timestamp coercion + error boundary (closes [#445](https://github.com/AntonioVentilii/vici-app/issues/445)) ([#498](https://github.com/AntonioVentilii/vici-app/issues/498)) ([105119b](https://github.com/AntonioVentilii/vici-app/commit/105119b4eb5578cd6ad1d594dc9083433f036e78))
* **arena:** keep Add-friend button visible in the zero-friends state (closes [#505](https://github.com/AntonioVentilii/vici-app/issues/505)) ([#507](https://github.com/AntonioVentilii/vici-app/issues/507)) ([6840d03](https://github.com/AntonioVentilii/vici-app/commit/6840d03b8901bbd3109a0e8a7866e62a2fe1a200))
* **arena:** rank-hero league scope opens that league's detail ([#720](https://github.com/AntonioVentilii/vici-app/issues/720)) ([0e35ad6](https://github.com/AntonioVentilii/vici-app/commit/0e35ad6059901cde6bb1f307cc99d073d171c082)), closes [#716](https://github.com/AntonioVentilii/vici-app/issues/716)
* **arena:** remove the leagues create '+' from the appbar ([#230](https://github.com/AntonioVentilii/vici-app/issues/230)) ([ef8e80b](https://github.com/AntonioVentilii/vici-app/commit/ef8e80b81dfbdfab98d4f1d53362b1ea3c389e9d))
* **auth:** break the Google sign-in loop by clearing the stale signed-in hint on failure ([#590](https://github.com/AntonioVentilii/vici-app/issues/590)) ([5a7036d](https://github.com/AntonioVentilii/vici-app/commit/5a7036de16693b1a8d44bf2009c00b838c133569))
* **auth:** drop identity-scoped localStorage on principal change ([#560](https://github.com/AntonioVentilii/vici-app/issues/560)) ([902ce34](https://github.com/AntonioVentilii/vici-app/commit/902ce34f23fb928f2fb7fe84cdce6cd2739d0692))
* **authn:** adopt onboarding pill treatment across sign-in surfaces ([#370](https://github.com/AntonioVentilii/vici-app/issues/370)) ([d3c784f](https://github.com/AntonioVentilii/vici-app/commit/d3c784f11c7e352a5fa06dfa77b8c637f21af427))
* **authn:** create #user doc on Apple sign-in so Juno adopts the session ([#453](https://github.com/AntonioVentilii/vici-app/issues/453)) ([8b2f66d](https://github.com/AntonioVentilii/vici-app/commit/8b2f66d88ca5d2d02f89e8bcccf47f7e26e24bd5))
* **authn:** drive II signer transport directly so Apple OIDC survives the ceremony ([#454](https://github.com/AntonioVentilii/vici-app/issues/454)) ([1e13dc0](https://github.com/AntonioVentilii/vici-app/commit/1e13dc050bd5d63ea9b6a9dcba27361f45123fc1))
* **authn:** legible disabled sign-in pill labels in Safari ([#419](https://github.com/AntonioVentilii/vici-app/issues/419)) ([0ff2002](https://github.com/AntonioVentilii/vici-app/commit/0ff20029d1fa9758d21819d5b8a349c80c5165e5))
* **auth:** stop sign-in flashing the gateway 500 page ([#753](https://github.com/AntonioVentilii/vici-app/issues/753)) ([#767](https://github.com/AntonioVentilii/vici-app/issues/767)) ([1476485](https://github.com/AntonioVentilii/vici-app/commit/14764858687ad1e35a4b0e7723542e24dfd16d01))
* **avatar:** dock editor at visible viewport bottom on iOS Chrome (closes [#670](https://github.com/AntonioVentilii/vici-app/issues/670)) ([#673](https://github.com/AntonioVentilii/vici-app/issues/673)) ([2253106](https://github.com/AntonioVentilii/vici-app/commit/22531064f9d5ba11197992c67c126a1c5b808259))
* **avatar:** keep the editor's Done button visible on iOS + reflect avatar edits in leagues ([#586](https://github.com/AntonioVentilii/vici-app/issues/586)) ([0b0bd92](https://github.com/AntonioVentilii/vici-app/commit/0b0bd9295f6d209f21eb42e176a0bd0cb9880d12))
* **battles:** carry scope/wager/trash-talk in league-detail challenge ([#360](https://github.com/AntonioVentilii/vici-app/issues/360)) ([0c97197](https://github.com/AntonioVentilii/vici-app/commit/0c97197bd54a9b31646d9b4ed51c1940e99b7677))
* **battles:** match intro copy, Alma Mater eyebrow, month-anchored season label ([#337](https://github.com/AntonioVentilii/vici-app/issues/337)) ([caea653](https://github.com/AntonioVentilii/vici-app/commit/caea653d1866c2dd59d828d5db9ff298189bfbb1))
* **battles:** style/animation parity (dividers, live pulse, podium sizing, copy) ([#335](https://github.com/AntonioVentilii/vici-app/issues/335)) ([5406d21](https://github.com/AntonioVentilii/vici-app/commit/5406d216b72e2040a32045fc5054ec8d4594a6ae))
* **battles:** surface the challenger league + dock create-bout actions on iOS ([#585](https://github.com/AntonioVentilii/vici-app/issues/585)) ([f85c268](https://github.com/AntonioVentilii/vici-app/commit/f85c2689fd00e15ce5234576c142338b0769e751))
* **branding:** correct domain to vici.market (was vici.markets) ([#288](https://github.com/AntonioVentilii/vici-app/issues/288)) ([ba0de03](https://github.com/AntonioVentilii/vici-app/commit/ba0de039410cba7baad5ac4f0cac1e5efc2a7af6))
* **dash:** correct/missed breakdown in resolution banner ([#391](https://github.com/AntonioVentilii/vici-app/issues/391)) ([c95f6a6](https://github.com/AntonioVentilii/vici-app/commit/c95f6a64d9f3bd0d1541b81b0453ce54000168d8))
* **dash:** day-zero cards theme-adaptive in light/peach ([#446](https://github.com/AntonioVentilii/vici-app/issues/446)) ([15e2464](https://github.com/AntonioVentilii/vici-app/commit/15e2464549ed80d5213db5eda5e16cf79dec79b3))
* **dash:** drop the page title header so the accuracy hero leads ([#721](https://github.com/AntonioVentilii/vici-app/issues/721)) ([ba3d89c](https://github.com/AntonioVentilii/vici-app/commit/ba3d89cddf422fd33ebc65d0259974ff3d76ac61))
* **dash:** list all open calls in the Day-1 calibrating view ([#743](https://github.com/AntonioVentilii/vici-app/issues/743)) ([023c5b6](https://github.com/AntonioVentilii/vici-app/commit/023c5b61f1cf0baca4391bfe6f66adb9e291007a)), closes [#737](https://github.com/AntonioVentilii/vici-app/issues/737)
* **dash:** show real spendable VXP in 'Available' (wallet + clearing free margin) ([#610](https://github.com/AntonioVentilii/vici-app/issues/610)) ([3242207](https://github.com/AntonioVentilii/vici-app/commit/32422074d8a2741b2c6ccbd00bdb6552f03089db))
* **dfx:** wire both icdc-core staging and production networks ([#263](https://github.com/AntonioVentilii/vici-app/issues/263)) ([3b02343](https://github.com/AntonioVentilii/vici-app/commit/3b023438282cc9568b5fa7c1271ed744f7b22e92))
* **e2e:** wrap minter init arg in Init variant for icdc-core v0.1.1 ([#760](https://github.com/AntonioVentilii/vici-app/issues/760)) ([109fd36](https://github.com/AntonioVentilii/vici-app/commit/109fd3633442e2e3a3fb8d66f40bfc997550b559))
* **economy:** grant new-user 1,500 VXP starter in one shot at registration ([#536](https://github.com/AntonioVentilii/vici-app/issues/536)) ([87f882f](https://github.com/AntonioVentilii/vici-app/commit/87f882ff7b4c7ccc17b70dbc3de2a986b9911769))
* **flow-art:** match figure limb skin to the face in WC templates ([#752](https://github.com/AntonioVentilii/vici-app/issues/752)) ([b6d6a99](https://github.com/AntonioVentilii/vici-app/commit/b6d6a99d53485df97ab0e487798dd89dfb344076))
* **flow-art:** render every WC card in its national palette ([#741](https://github.com/AntonioVentilii/vici-app/issues/741)) ([2352628](https://github.com/AntonioVentilii/vici-app/commit/2352628ba7e2946aa309841969edb9c5ddabbda2))
* **flow:** aesthetic polish pass ([#186](https://github.com/AntonioVentilii/vici-app/issues/186)) ([01791ab](https://github.com/AntonioVentilii/vici-app/commit/01791ab4c64919edee1b0868283b48e6dad51a20))
* **flow:** anchor FlowCard probs + footer to card bottom ([#316](https://github.com/AntonioVentilii/vici-app/issues/316)) ([277f0a3](https://github.com/AntonioVentilii/vici-app/commit/277f0a3e0cb1f78d7d38f3f41cf79a0d92e824b5))
* **flow:** avatar stack flips through the FlowCard back on iOS ([#529](https://github.com/AntonioVentilii/vici-app/issues/529)) ([d766315](https://github.com/AntonioVentilii/vici-app/commit/d766315ffb39414ac917bfc5895f68ee95a8a57d))
* **flow:** bound ACTIVITIES queries instead of full-collection scans ([#372](https://github.com/AntonioVentilii/vici-app/issues/372)) ([669916f](https://github.com/AntonioVentilii/vici-app/commit/669916fe3086907b9b4895dd6c8e268c4ac65334))
* **flow:** card stands alone over an empty stage; next card rises from below ([#468](https://github.com/AntonioVentilii/vici-app/issues/468)) ([d3480d3](https://github.com/AntonioVentilii/vici-app/commit/d3480d306bdcf65ef19e45239764e2e93ff7d160))
* **flow:** center WORLD CUP deck badge label and dot in top bar ([#313](https://github.com/AntonioVentilii/vici-app/issues/313)) ([7335105](https://github.com/AntonioVentilii/vici-app/commit/7335105d63bcfc8acdb30e2aa04b5843fc112e75))
* **flow:** clean avatar stack + drop non-canonical callers pill ([#329](https://github.com/AntonioVentilii/vici-app/issues/329)) ([b32f92d](https://github.com/AntonioVentilii/vici-app/commit/b32f92d65b3750ad603482f10854c0ef63a13acf))
* **flow:** cold-load + resolution-reveal cards theme-adaptive ([#448](https://github.com/AntonioVentilii/vici-app/issues/448)) ([a2b1f6c](https://github.com/AntonioVentilii/vici-app/commit/a2b1f6c1fcdc3846d119c457b6d4a99efca8a93c))
* **flow:** drop foreign-word and emotion-tag captions from market artwork ([#239](https://github.com/AntonioVentilii/vici-app/issues/239)) ([278f585](https://github.com/AntonioVentilii/vici-app/commit/278f5859ea1d1f93fff9116a914acba3a99b4bbc))
* **flow:** exclude already-called markets from the swipe deck ([#595](https://github.com/AntonioVentilii/vici-app/issues/595)) ([#600](https://github.com/AntonioVentilii/vici-app/issues/600)) ([be902b7](https://github.com/AntonioVentilii/vici-app/commit/be902b7afad35570e1add3b5d7bb6e57d6d4eabe))
* **flow:** full WC artwork recipe port + per-nation R16 scenes + seed-varied fallback (closes [#502](https://github.com/AntonioVentilii/vici-app/issues/502)) ([#508](https://github.com/AntonioVentilii/vici-app/issues/508)) ([d6360a5](https://github.com/AntonioVentilii/vici-app/commit/d6360a5fee3b23d73ea356c2021ce5b8f35b2bb1))
* **flow:** hold XP commit pill legible before fade-out ([#408](https://github.com/AntonioVentilii/vici-app/issues/408)) ([8a45e95](https://github.com/AntonioVentilii/vici-app/commit/8a45e95bc1e31b1992f7e3ca0d7a1e99345a1b5e))
* **flow:** make the deck gesture-coach card actually drift/blur ([#433](https://github.com/AntonioVentilii/vici-app/issues/433)) ([bf87b0f](https://github.com/AntonioVentilii/vici-app/commit/bf87b0fdd553ae27c44ef297d6f6e7f4067bfe49))
* **flow:** match card header chip and title styling ([#241](https://github.com/AntonioVentilii/vici-app/issues/241)) ([dc11546](https://github.com/AntonioVentilii/vici-app/commit/dc115469a1416112dff271980ba4b3e952929dee))
* **flow:** match flipped card header, resolution block, and stake slider ([#323](https://github.com/AntonioVentilii/vici-app/issues/323)) ([909534b](https://github.com/AntonioVentilii/vici-app/commit/909534bb71ccfed2aaf3b22572d8efbaf3765174))
* **flow:** match top-bar notification bell style + glyph ([#324](https://github.com/AntonioVentilii/vici-app/issues/324)) ([96698e7](https://github.com/AntonioVentilii/vici-app/commit/96698e781ffa7313629311a7eb1b5a001801c182))
* **flow:** order-book-aware call payout preview ([#557](https://github.com/AntonioVentilii/vici-app/issues/557)) ([757f7f5](https://github.com/AntonioVentilii/vici-app/commit/757f7f514f9bd21c17205397a5b2f24fb0e32f62))
* **flow:** persist daily-goal count so the 15/day cap survives a refresh (closes [#484](https://github.com/AntonioVentilii/vici-app/issues/484)) ([#490](https://github.com/AntonioVentilii/vici-app/issues/490)) ([7ccdda0](https://github.com/AntonioVentilii/vici-app/commit/7ccdda00fa8e5c748cafe34ffc00ec56cfbf540f))
* **flow:** play gating beat in an empty gap, not over a frozen card ([#435](https://github.com/AntonioVentilii/vici-app/issues/435)) ([#458](https://github.com/AntonioVentilii/vici-app/issues/458)) ([d7ccfa1](https://github.com/AntonioVentilii/vici-app/commit/d7ccfa1051893d1cc5c09f4f8282cb13f7916a21))
* **flow:** read the preview deck via fast (non-certified) queries ([#374](https://github.com/AntonioVentilii/vici-app/issues/374)) ([bcea378](https://github.com/AntonioVentilii/vici-app/commit/bcea3783c2f64b7160211fd31afecf420990b6f1))
* **flow:** recycle the deck instead of surfacing the empty state when all markets are excluded ([#231](https://github.com/AntonioVentilii/vici-app/issues/231)) ([dcf0e81](https://github.com/AntonioVentilii/vici-app/commit/dcf0e8142e81c9bf62b10db8d10eca6bd68323d4))
* **flow:** restyle card SIZE footer as a pill chip ([#240](https://github.com/AntonioVentilii/vici-app/issues/240)) ([4911ad6](https://github.com/AntonioVentilii/vici-app/commit/4911ad61de8e3576a00265da70accee99ebaf19e))
* **flow:** resume the daily goal from persisted progress (closes [#485](https://github.com/AntonioVentilii/vici-app/issues/485), closes [#484](https://github.com/AntonioVentilii/vici-app/issues/484)) ([#497](https://github.com/AntonioVentilii/vici-app/issues/497)) ([22b9bee](https://github.com/AntonioVentilii/vici-app/commit/22b9bee9ca10af23890abaace72a49b5fac6ee79))
* **flow:** rotate Flow entry copy off animationend to kill empty gaps ([#314](https://github.com/AntonioVentilii/vici-app/issues/314)) ([9d66fb3](https://github.com/AntonioVentilii/vici-app/commit/9d66fb343f0e7efaf14b2cf4aac814f91a3064f4))
* **flow:** round order price in activity feed ([#535](https://github.com/AntonioVentilii/vici-app/issues/535)) ([b386e88](https://github.com/AntonioVentilii/vici-app/commit/b386e88b07f01647dd8a3f49413b38188e62f59a))
* **flow:** scan MARKET_METADATA once per warm ([#371](https://github.com/AntonioVentilii/vici-app/issues/371)) ([49bed60](https://github.com/AntonioVentilii/vici-app/commit/49bed605b14abf9e6534c3ca7b4aed007f373c6d))
* **flow:** seed lifetime milestones from real call count ([#354](https://github.com/AntonioVentilii/vici-app/issues/354)) ([feb609d](https://github.com/AntonioVentilii/vici-app/commit/feb609d680cdb916a0a590b8210f290941956f0f))
* **flow:** session-end spacing + feedback stagger parity ([#244](https://github.com/AntonioVentilii/vici-app/issues/244)) ([ed4e92a](https://github.com/AntonioVentilii/vici-app/commit/ed4e92aee7aaf2c88c0601eeea123186dcce5baf))
* **flow:** show the day-long count in the top bar, not the sitting slice ([#714](https://github.com/AntonioVentilii/vici-app/issues/714)) ([3da90cf](https://github.com/AntonioVentilii/vici-app/commit/3da90cfd56005e564029133dbec45c6e9e2a3659))
* **flow:** skip advances silently — drop the full-stage SKIPPED scrim ([#467](https://github.com/AntonioVentilii/vici-app/issues/467)) ([71df8aa](https://github.com/AntonioVentilii/vici-app/commit/71df8aa504459766519dcadbb452344c30fe2967))
* **flow:** stop clipping the predictors row on the card (closes [#478](https://github.com/AntonioVentilii/vici-app/issues/478)) ([#495](https://github.com/AntonioVentilii/vici-app/issues/495)) ([7810ca0](https://github.com/AntonioVentilii/vici-app/commit/7810ca0f664d889b95482c479b838afab77a790c))
* **flow:** sync gating-beat cue to reveal + match swipe-settle easing ([#414](https://github.com/AntonioVentilii/vici-app/issues/414)) ([b040894](https://github.com/AntonioVentilii/vici-app/commit/b040894bc34a98b9f7c2f01e984fd19572443bdc))
* **flow:** vertically center the swipe XP toast badge ([#699](https://github.com/AntonioVentilii/vici-app/issues/699)) ([1eead97](https://github.com/AntonioVentilii/vici-app/commit/1eead97157a27e30012a021e05cd9cfd709a75d6))
* **flow:** wire cold-load entry to real deck-ready state ([#425](https://github.com/AntonioVentilii/vici-app/issues/425)) ([81257fd](https://github.com/AntonioVentilii/vici-app/commit/81257fd587af272371b60829940709c08e304ef0))
* **friends:** referral hero reflects diminishing referrer-reward curve ([#407](https://github.com/AntonioVentilii/vici-app/issues/407)) ([530cad2](https://github.com/AntonioVentilii/vici-app/commit/530cad2d2c16609c9ee6cfcaf8810d562ab698a8))
* **frontend:** use the bespoke onboarding first-call card ([#317](https://github.com/AntonioVentilii/vici-app/issues/317)) ([eeaedfe](https://github.com/AntonioVentilii/vici-app/commit/eeaedfea917070e5a2d2fa3eae012fd7e4e5e6c1))
* **handle:** preserve case + accents in stored handles; dedup by folded key ([#606](https://github.com/AntonioVentilii/vici-app/issues/606)) ([3d30e89](https://github.com/AntonioVentilii/vici-app/commit/3d30e89aa8493fb838190521f45d04f09f9b2394))
* **handle:** reject whitespace / out-of-charset handles on FE + satellite ([#604](https://github.com/AntonioVentilii/vici-app/issues/604)) ([98e0830](https://github.com/AntonioVentilii/vici-app/commit/98e083012ab10589b7efcdfa8659003342476391))
* **haptics:** floor sub-20ms buzzes on Android + add /admin/haptics smoke-test ([#603](https://github.com/AntonioVentilii/vici-app/issues/603)) ([640c3dc](https://github.com/AntonioVentilii/vici-app/commit/640c3dc88ec264482f9770c40cc2349606c29cab))
* **i18n:** backfill missing it/es/de/fr translations ([#734](https://github.com/AntonioVentilii/vici-app/issues/734)) ([75a91af](https://github.com/AntonioVentilii/vici-app/commit/75a91af72c7f67493526c9be84c18035bf15cd3d))
* **i18n:** make pt European Portuguese, distinct from pt-BR ([#729](https://github.com/AntonioVentilii/vici-app/issues/729)) ([97a86c8](https://github.com/AntonioVentilii/vici-app/commit/97a86c86db41daf3e05b3678735ece990fd97726))
* **i18n:** use prediction terminology across locale catalogs ([#309](https://github.com/AntonioVentilii/vici-app/issues/309)) ([2784770](https://github.com/AntonioVentilii/vici-app/commit/278477088c2035a0c05304f9ec23f7886895ea97))
* **i18n:** use prediction terminology in zh-CN catalog ([#294](https://github.com/AntonioVentilii/vici-app/issues/294)) ([ccc05de](https://github.com/AntonioVentilii/vici-app/commit/ccc05dedda78c0692945844fb283242e254c73ff))
* **i18n:** use VXP (not XP) in user-facing copy ([#412](https://github.com/AntonioVentilii/vici-app/issues/412)) ([7913bbc](https://github.com/AntonioVentilii/vici-app/commit/7913bbc58c3ad2e57f3680f097aee464b8fbed25))
* **invite:** make the Profile share link resolve (/join + /i twins) ([#746](https://github.com/AntonioVentilii/vici-app/issues/746)) ([0c8dadd](https://github.com/AntonioVentilii/vici-app/commit/0c8dadd24f05b01de2d2714d9e393080556b7186))
* **invites:** returning users skip onboarding on invite/signup landings ([#233](https://github.com/AntonioVentilii/vici-app/issues/233)) ([119a3a9](https://github.com/AntonioVentilii/vici-app/commit/119a3a9f1f0cd9030c9b565c247b13352034466a))
* **ios:** clear iOS Chrome's native bottom toolbar on docked sheet footers ([#718](https://github.com/AntonioVentilii/vici-app/issues/718)) ([2253e55](https://github.com/AntonioVentilii/vici-app/commit/2253e55a4c51ad4971f276db6650887b6e67d813)), closes [#670](https://github.com/AntonioVentilii/vici-app/issues/670)
* **ios:** clear the bottom toolbar on docked footers in Safari too ([#751](https://github.com/AntonioVentilii/vici-app/issues/751)) ([aab116a](https://github.com/AntonioVentilii/vici-app/commit/aab116afad666370ba5da4af39747b5b7f232319))
* **ios:** one visualViewport primitive behind every bottom-docked overlay ([#683](https://github.com/AntonioVentilii/vici-app/issues/683)) ([4b043ca](https://github.com/AntonioVentilii/vici-app/commit/4b043cae64953d49b249e7efabbd40f0d329316a))
* **ios:** pin overlays to visualViewport so docked CTAs clear the iOS Chrome toolbar ([#680](https://github.com/AntonioVentilii/vici-app/issues/680)) ([441060a](https://github.com/AntonioVentilii/vici-app/commit/441060a8ae01fbbe687f1b09bd49e51b9a2e519b)), closes [#670](https://github.com/AntonioVentilii/vici-app/issues/670)
* **landing:** advance the desktop nav indicator to the FAQ section ([#757](https://github.com/AntonioVentilii/vici-app/issues/757)) ([e05dc69](https://github.com/AntonioVentilii/vici-app/commit/e05dc6935a98007d52ad98b2939b15029f45e39b))
* **landing:** bronze podium tile no longer clips school short-name ([#285](https://github.com/AntonioVentilii/vici-app/issues/285)) ([#462](https://github.com/AntonioVentilii/vici-app/issues/462)) ([1a2b086](https://github.com/AntonioVentilii/vici-app/commit/1a2b08629683e09988370dae83a85d3ba0508152))
* **landing:** de-dupe proof count, match menu disclosure copy, hero headline spacing ([#662](https://github.com/AntonioVentilii/vici-app/issues/662)) ([1df9080](https://github.com/AntonioVentilii/vici-app/commit/1df908020386cf557d6b9192399e58e0680a35d6))
* **landing:** de-version names, locale-aware proof count, sticky status tabs, status-before-proof order, centered FAQ ([#652](https://github.com/AntonioVentilii/vici-app/issues/652)) ([1e3fd2a](https://github.com/AntonioVentilii/vici-app/commit/1e3fd2abfd93836d9a8b7a2e381368377c8d582a))
* **landing:** derive World Cup kickoff countdown live (closes [#501](https://github.com/AntonioVentilii/vici-app/issues/501)) ([#509](https://github.com/AntonioVentilii/vici-app/issues/509)) ([b7175a1](https://github.com/AntonioVentilii/vici-app/commit/b7175a1ae3d9a9568838bf675de85261a8a0157f))
* **landing:** drop live nav-pill blur on iOS to stop scroll flicker ([#677](https://github.com/AntonioVentilii/vici-app/issues/677)) ([5827bb6](https://github.com/AntonioVentilii/vici-app/commit/5827bb6055168ac7f42b8661617f6d4302358e8f))
* **landing:** even podium stagger after the BERK fix ([#463](https://github.com/AntonioVentilii/vici-app/issues/463)) ([b76876e](https://github.com/AntonioVentilii/vici-app/commit/b76876ec95f467197c91be675a302603e338db19))
* **landing:** frost the desktop nav into a contrasting band when scrolled ([#756](https://github.com/AntonioVentilii/vici-app/issues/756)) ([7a53a02](https://github.com/AntonioVentilii/vici-app/commit/7a53a026f72dcb5efcc9de096b1265f68db335a2))
* **landing:** hero title spacing + demo card layout to match design ([#698](https://github.com/AntonioVentilii/vici-app/issues/698)) ([b038b88](https://github.com/AntonioVentilii/vici-app/commit/b038b88a55aff2a766036c15bf16aa5d04df9baa))
* **landing:** highlight top university (+▲1) and fit the mobile hero card ([#661](https://github.com/AntonioVentilii/vici-app/issues/661)) ([f1c8841](https://github.com/AntonioVentilii/vici-app/commit/f1c8841dddfe85f22ca522017b2ea09853a45768))
* **landing:** localize LandingConsensusCompass aria-label ([#426](https://github.com/AntonioVentilii/vici-app/issues/426)) ([6bc810f](https://github.com/AntonioVentilii/vici-app/commit/6bc810f75f7f26133cae8755f614c67da37fe1d1))
* **landing:** localize Status universities per language + always highlight the leader ([#664](https://github.com/AntonioVentilii/vici-app/issues/664)) ([ae469a6](https://github.com/AntonioVentilii/vici-app/commit/ae469a6735be6c84ad8f2aeecc40b323cfae92f5))
* **landing:** make home ticker loop seamless ([#258](https://github.com/AntonioVentilii/vici-app/issues/258)) ([a14c738](https://github.com/AntonioVentilii/vici-app/commit/a14c738a0d633465739b54d3b9e6fe7aa914e124))
* **landing:** move the ticker below the hero to match the prototype ([#237](https://github.com/AntonioVentilii/vici-app/issues/237)) ([6e6d301](https://github.com/AntonioVentilii/vici-app/commit/6e6d301556ed484dc9e0fdf7083476f2d32a05bf))
* **landing:** restore desktop Join-now CTA to its compact pill shape ([#690](https://github.com/AntonioVentilii/vici-app/issues/690)) ([360472c](https://github.com/AntonioVentilii/vici-app/commit/360472c7d35ecc7a48f43c4c2ba2ff00fd5753b5))
* **landing:** restore the ® on the hero kicker (World Cup 2026®) ([#693](https://github.com/AntonioVentilii/vici-app/issues/693)) ([b3cddf4](https://github.com/AntonioVentilii/vici-app/commit/b3cddf4995447d400346fe9d44de46f6e3b3087e))
* **landing:** scroll the landing in an inner viewport on iOS to stop the nav judder ([#682](https://github.com/AntonioVentilii/vici-app/issues/682)) ([d429111](https://github.com/AntonioVentilii/vici-app/commit/d42911146cc7fb099747926dab429282a6866dc8))
* **landing:** seamless nav at top, frost-in on scroll ([#660](https://github.com/AntonioVentilii/vici-app/issues/660)) ([a49b8b2](https://github.com/AntonioVentilii/vici-app/commit/a49b8b22e0ead6f3d0b6c9534bccd7404d7a7c9d))
* **landing:** stop the mobile nav pill flickering on iOS while scrolling ([#671](https://github.com/AntonioVentilii/vici-app/issues/671)) ([d930043](https://github.com/AntonioVentilii/vici-app/commit/d9300437d4fd7f103873a245ed843280e6d258bc))
* **landing:** two-column footer (Help, Legal) with Imprint ([#731](https://github.com/AntonioVentilii/vici-app/issues/731)) ([b35014e](https://github.com/AntonioVentilii/vici-app/commit/b35014ecd25fb07636dd20c82c277f028e1628c6))
* **leaderboard:** rank by accuracy ([#748](https://github.com/AntonioVentilii/vici-app/issues/748)) ([5a35004](https://github.com/AntonioVentilii/vici-app/commit/5a350040b7ec1dd7e189588482b520887807e141)), closes [#738](https://github.com/AntonioVentilii/vici-app/issues/738)
* **league:** match detail header + add league privacy ([#322](https://github.com/AntonioVentilii/vici-app/issues/322)) ([dfd57fe](https://github.com/AntonioVentilii/vici-app/commit/dfd57fed08456ca1c957987c8d6daca582f4a1ea))
* **leagues:** align league + friend surfaces with design ([#472](https://github.com/AntonioVentilii/vici-app/issues/472)) ([c84775e](https://github.com/AntonioVentilii/vici-app/commit/c84775e18b621862811669b069d832f028b7aa49))
* **leagues:** card surface + empty-state fidelity ([#400](https://github.com/AntonioVentilii/vici-app/issues/400)) ([40115e0](https://github.com/AntonioVentilii/vici-app/commit/40115e0336bfaadd73a15c23c7076c9409db5131))
* **leagues:** close the school picker after a successful code verification ([#764](https://github.com/AntonioVentilii/vici-app/issues/764)) ([40e4f37](https://github.com/AntonioVentilii/vici-app/commit/40e4f37bc7c587e946b8edecd073f6cb9828d0a9))
* **leagues:** fix join-by-invite trap, return camelCase Option&lt;League&gt; ([#512](https://github.com/AntonioVentilii/vici-app/issues/512)) ([91b2215](https://github.com/AntonioVentilii/vici-app/commit/91b2215f83c776bcce5e5bd1a8c15eac9df57c7d))
* **leagues:** make invite links resolvable via /league/[code] ([#223](https://github.com/AntonioVentilii/vici-app/issues/223)) ([88026b6](https://github.com/AntonioVentilii/vici-app/commit/88026b645df9b2caeacd2cacb6aa29c9db50c932))
* **leagues:** resolve battle opponents to current league name, not id ([#601](https://github.com/AntonioVentilii/vici-app/issues/601)) ([c0ee4ff](https://github.com/AntonioVentilii/vici-app/commit/c0ee4ff33ff8b97eb9d97f83eaa89004b79b12cb))
* **leagues:** use Juno `version` token on doc updates (closes [#487](https://github.com/AntonioVentilii/vici-app/issues/487)) ([#491](https://github.com/AntonioVentilii/vici-app/issues/491)) ([f2503ef](https://github.com/AntonioVentilii/vici-app/commit/f2503eff1b8aae45a853dc87afed6b56a8b74d16))
* **legal:** raise the play disclaimer age gate to 18+ ([#730](https://github.com/AntonioVentilii/vici-app/issues/730)) ([910f2c8](https://github.com/AntonioVentilii/vici-app/commit/910f2c802abb8a7e6ff03e890023a6a13a97a861))
* **market-detail:** ghost header buttons + eye save toggle ([#321](https://github.com/AntonioVentilii/vici-app/issues/321)) ([033bfe0](https://github.com/AntonioVentilii/vici-app/commit/033bfe012afaba7ab6c9bbc5fa29de9a04401f63))
* **market-detail:** market-order confirmation as bottom sheet (mobile) / modal (desktop) ([#327](https://github.com/AntonioVentilii/vici-app/issues/327)) ([0df5168](https://github.com/AntonioVentilii/vici-app/commit/0df5168682caf2c19dcb0e5077cef94ce2928af6))
* **markets:** cold-start 'New' label on list rows + featured cards ([#399](https://github.com/AntonioVentilii/vici-app/issues/399)) ([1350a3d](https://github.com/AntonioVentilii/vici-app/commit/1350a3d53c37d0676206ccf735be5655954eeb68))
* **markets:** consistent short/full category labels (WC vs WORLD CUP) ([#341](https://github.com/AntonioVentilii/vici-app/issues/341)) ([e03037c](https://github.com/AntonioVentilii/vici-app/commit/e03037ca423216ebb886d01a7a386552bbc1606e))
* **markets:** make Trending 'See all' scroll to the full list (closes [#488](https://github.com/AntonioVentilii/vici-app/issues/488)) ([#492](https://github.com/AntonioVentilii/vici-app/issues/492)) ([84077e9](https://github.com/AntonioVentilii/vici-app/commit/84077e993ab917318c12eba6cd2165393757a57c))
* **markets:** remove non-canonical sort control ([#320](https://github.com/AntonioVentilii/vici-app/issues/320)) ([719cd62](https://github.com/AntonioVentilii/vici-app/commit/719cd62c8652d6455d0a28a89d50d60d00f2bf58))
* **markets:** single-line "World Cup 2026" eyebrow ([#325](https://github.com/AntonioVentilii/vici-app/issues/325)) ([7cb4caa](https://github.com/AntonioVentilii/vici-app/commit/7cb4caa8eea05a12e44be221de5970dbecdb7dff))
* **markets:** split duplicated description/resolution on 77 deck markets ([#710](https://github.com/AntonioVentilii/vici-app/issues/710)) ([4742203](https://github.com/AntonioVentilii/vici-app/commit/4742203a2ce1e63c169969cec6e6500a73bc99e1))
* **markets:** WC header as a mono-uppercase eyebrow ([#724](https://github.com/AntonioVentilii/vici-app/issues/724)) ([c1e3ad1](https://github.com/AntonioVentilii/vici-app/commit/c1e3ad13f84f002dc10d230d2da847aefbcbbbae))
* **menagerie:** single source of truth for trophy tiers + loading state ([#755](https://github.com/AntonioVentilii/vici-app/issues/755)) ([#761](https://github.com/AntonioVentilii/vici-app/issues/761)) ([a29e609](https://github.com/AntonioVentilii/vici-app/commit/a29e609209de653512d7c816d4ff3b44e2eb8065))
* **nav:** lift Flow tab to the laurel-halo treatment in the bottom pill nav ([#388](https://github.com/AntonioVentilii/vici-app/issues/388)) ([19938bb](https://github.com/AntonioVentilii/vici-app/commit/19938bb63c7b223c8b12659353d263d5be780c75))
* **nav:** slide the mobile pill indicator between tabs ([#226](https://github.com/AntonioVentilii/vici-app/issues/226)) ([a1ad641](https://github.com/AntonioVentilii/vici-app/commit/a1ad641b555b0265554bb249cc66b320cf4f7932))
* **notifications:** keep inbox read-state across same-user sign-ins ([#584](https://github.com/AntonioVentilii/vici-app/issues/584)) ([461dc6a](https://github.com/AntonioVentilii/vici-app/commit/461dc6a6e3ee0260b946759881e39af8f5ba4d42))
* **onboarding:** align handle-mode tabs + headline spacing ([#389](https://github.com/AntonioVentilii/vici-app/issues/389)) ([600e8ad](https://github.com/AntonioVentilii/vici-app/commit/600e8ad990469e7bdf3038cb315e23c87014f5aa))
* **onboarding:** always show first-call swipe coach ([#339](https://github.com/AntonioVentilii/vici-app/issues/339)) ([01e2a01](https://github.com/AntonioVentilii/vici-app/commit/01e2a01b1ccef945a2ea4486a019d44f60567e23))
* **onboarding:** bring Beat 2 handle pick to design parity ([#312](https://github.com/AntonioVentilii/vici-app/issues/312)) ([ad9e41f](https://github.com/AntonioVentilii/vici-app/commit/ad9e41fcb91dbbfda9d8ebcb171a8180bd39fa4a))
* **onboarding:** contain team-picker country grid + correct WC eyebrow title ([#310](https://github.com/AntonioVentilii/vici-app/issues/310)) ([5d44042](https://github.com/AntonioVentilii/vici-app/commit/5d440428138a3ba4cb83556c34f61eed815584f4))
* **onboarding:** pill auth buttons for Beat 3 gate ([#315](https://github.com/AntonioVentilii/vici-app/issues/315)) ([a26f019](https://github.com/AntonioVentilii/vici-app/commit/a26f01966b933c496b9628c3f2afd516b1b87547))
* **onboarding:** remove duplicated YES/NO split below first-call card ([#423](https://github.com/AntonioVentilii/vici-app/issues/423)) ([a8c9f9d](https://github.com/AntonioVentilii/vici-app/commit/a8c9f9d86d716451ff8c9f810363201359f15588))
* **onboarding:** restore plain footer fine-print on Beat 3 ([#220](https://github.com/AntonioVentilii/vici-app/issues/220)) ([bbca9e9](https://github.com/AntonioVentilii/vici-app/commit/bbca9e984fe4678cbc095252749976f94bd349af))
* **onboarding:** stamp handleLastChangeMs so Finish setup persists new-user choices ([#432](https://github.com/AntonioVentilii/vici-app/issues/432)) ([768dd97](https://github.com/AntonioVentilii/vici-app/commit/768dd971f5bd0a4be4b92de1712fb1c4131c2efd))
* **onboarding:** starter pack reads "FIFA World Cup" ([#222](https://github.com/AntonioVentilii/vici-app/issues/222)) ([5c1509b](https://github.com/AntonioVentilii/vici-app/commit/5c1509bcf5922660e3139083a2b2e77b8c9e43d5))
* **onboarding:** theme-adaptive surfaces in light/peach ([#447](https://github.com/AntonioVentilii/vici-app/issues/447)) ([3720101](https://github.com/AntonioVentilii/vici-app/commit/372010108f1cb31a29ad2930cac8999659515ad9))
* **profile:** align identity/affiliation cards with design system ([#396](https://github.com/AntonioVentilii/vici-app/issues/396)) ([aeed0dc](https://github.com/AntonioVentilii/vici-app/commit/aeed0dc085db385c4c77f94c92f698ab2dd23ad6))
* **profile:** Alma Mater verification reads 'coming soon', not a bare 'Unverified' pill ([#452](https://github.com/AntonioVentilii/vici-app/issues/452)) ([463a25f](https://github.com/AntonioVentilii/vici-app/commit/463a25f37b1d288bea9ce68bb49c69df7f0dd702))
* **profile:** avatar editor as full-screen panel (mobile) + hide pill-nav ([#696](https://github.com/AntonioVentilii/vici-app/issues/696)) ([2febfca](https://github.com/AntonioVentilii/vici-app/commit/2febfca00c414d1a8ab5fe629d97f52c3575ed9e))
* **profile:** avatar editor grid scrolls so the footer never clips (iOS) ([#701](https://github.com/AntonioVentilii/vici-app/issues/701)) ([5142a78](https://github.com/AntonioVentilii/vici-app/commit/5142a7889da2645c44a837f53bdded08de026c15))
* **profile:** avatar editor subtitle in sentence case ([#694](https://github.com/AntonioVentilii/vici-app/issues/694)) ([43c5b5c](https://github.com/AntonioVentilii/vici-app/commit/43c5b5c83c610a90cae49f1070432b80a43b8cfa))
* **profile:** edit-handle sheet footer no longer clips on iOS ([#742](https://github.com/AntonioVentilii/vici-app/issues/742)) ([5e3df8e](https://github.com/AntonioVentilii/vici-app/commit/5e3df8ef43ab66c83736d9684aaa6c7e7b58f925)), closes [#739](https://github.com/AntonioVentilii/vici-app/issues/739)
* **profile:** give the avatar hero headroom so the full bust shows ([#697](https://github.com/AntonioVentilii/vici-app/issues/697)) ([8a21b89](https://github.com/AntonioVentilii/vici-app/commit/8a21b896d1adbfef7b2f45dab43741905abb3a45))
* **profile:** label the country affiliation slot "Country" ([#723](https://github.com/AntonioVentilii/vici-app/issues/723)) ([4143302](https://github.com/AntonioVentilii/vici-app/commit/41433027677dc4b1a83d9e8052b7b3e28293a48a))
* **profile:** patch stats fields instead of re-sending whole snapshot ([#559](https://github.com/AntonioVentilii/vici-app/issues/559)) ([915fff7](https://github.com/AntonioVentilii/vici-app/commit/915fff70187b0202c13b99c5ed472846d2541d08))
* **profile:** stop the Alma Mater "verification — coming soon" hint overflowing the tile ([#470](https://github.com/AntonioVentilii/vici-app/issues/470)) ([18e1a78](https://github.com/AntonioVentilii/vici-app/commit/18e1a78c5f9e100c19458b808773e22bb341df5f))
* **profile:** tighten title-to-content gap to match proto ([#243](https://github.com/AntonioVentilii/vici-app/issues/243)) ([9a6ecdb](https://github.com/AntonioVentilii/vici-app/commit/9a6ecdb9bc6e09e2f2a67109b808bf42de537fe2))
* **profile:** wrap affiliations section in its own card ([#318](https://github.com/AntonioVentilii/vici-app/issues/318)) ([7a1f74e](https://github.com/AntonioVentilii/vici-app/commit/7a1f74eb2b958a559a363177097aef1742931b60))
* **referral:** pay VXP bonuses inline — onSetDoc never fires for serverless writes ([#522](https://github.com/AntonioVentilii/vici-app/issues/522)) ([#528](https://github.com/AntonioVentilii/vici-app/issues/528)) ([cacac90](https://github.com/AntonioVentilii/vici-app/commit/cacac901fff6b69346846fef161e7cb0c35b9785))
* **referral:** tier-reflecting invite copy + XP→VXP slip ([#405](https://github.com/AntonioVentilii/vici-app/issues/405)) ([b275900](https://github.com/AntonioVentilii/vici-app/commit/b275900c4c2fc87a9b4f9fa4395cda5612c6851d))
* **relations:** auto-accept mutual friend requests instead of erroring ([#238](https://github.com/AntonioVentilii/vici-app/issues/238)) ([ec2ebd5](https://github.com/AntonioVentilii/vici-app/commit/ec2ebd59396e277164ace0dde2f77664db7abd37))
* **satellite:** pay the founder VXP award promised on league creation ([#768](https://github.com/AntonioVentilii/vici-app/issues/768)) ([5eeefec](https://github.com/AntonioVentilii/vici-app/commit/5eeefec7996536a1ef7a5035f86144e446794c8a))
* **scripts:** deploy-markets.sh byte-safe locale for non-ASCII titles ([#264](https://github.com/AntonioVentilii/vici-app/issues/264)) ([c477bef](https://github.com/AntonioVentilii/vici-app/commit/c477bef651284425b0f73c41a353b9d7d6c80f68))
* **scripts:** send required resolution in deploy-markets ([#655](https://github.com/AntonioVentilii/vici-app/issues/655)) ([970195f](https://github.com/AntonioVentilii/vici-app/commit/970195f7ea741951e08ce71768d0bd24eaf3ca1b)), closes [#455](https://github.com/AntonioVentilii/vici-app/issues/455)
* **settings:** align appbar title size with prototype ([#219](https://github.com/AntonioVentilii/vici-app/issues/219)) ([7c03fc8](https://github.com/AntonioVentilii/vici-app/commit/7c03fc88ae5e15267381f520413a2618ebb046ca))
* **settings:** bare Flow-deck card icon (no tile) ([#326](https://github.com/AntonioVentilii/vici-app/issues/326)) ([4d3e5db](https://github.com/AntonioVentilii/vici-app/commit/4d3e5db8b4708b28774bacfe5b83bf0fb4a3b4c2))
* **settings:** bare-glyph row icons + account-card row separators ([#319](https://github.com/AntonioVentilii/vici-app/issues/319)) ([d618672](https://github.com/AntonioVentilii/vici-app/commit/d61867262a4c38f08ee150ffd19e330492ab7e2a))
* **settings:** destructive styling for the sign-out confirmation ([#377](https://github.com/AntonioVentilii/vici-app/issues/377)) ([9fd6ca8](https://github.com/AntonioVentilii/vici-app/commit/9fd6ca825e8d0f1003e8fc1e9f4c815744c7f96d))
* **settings:** sign-in method `Key` icon + compact change-email button (closes [#479](https://github.com/AntonioVentilii/vici-app/issues/479), closes [#480](https://github.com/AntonioVentilii/vici-app/issues/480)) ([#493](https://github.com/AntonioVentilii/vici-app/issues/493)) ([5d7b9d7](https://github.com/AntonioVentilii/vici-app/commit/5d7b9d7b3751aa13c638b6b1213be8419bf7c1bd))
* **share:** tri-theme tokens, eyebrow weight + spacing rhythm in SharePopover ([#401](https://github.com/AntonioVentilii/vici-app/issues/401)) ([33abf9b](https://github.com/AntonioVentilii/vici-app/commit/33abf9bc15d709addc383990c1cbc44c79703f46))
* **signin:** align legal copy, email field, and CTA buttons to design tokens ([#390](https://github.com/AntonioVentilii/vici-app/issues/390)) ([f360293](https://github.com/AntonioVentilii/vici-app/commit/f36029378dd73348522cc1f0c06f7943365cc1c2))
* **stats:** lifetime realized P&L sums signed cashflow, not qty/1e8×price ([#515](https://github.com/AntonioVentilii/vici-app/issues/515)) ([e72e0aa](https://github.com/AntonioVentilii/vici-app/commit/e72e0aa88f7c1262168e4fec54be352bfe43e847))
* **stats:** show 100% accuracy until a prediction settles ([#625](https://github.com/AntonioVentilii/vici-app/issues/625)) ([93bf8cb](https://github.com/AntonioVentilii/vici-app/commit/93bf8cb1057db71b57fee35a9b292e1237608762))
* **theme:** achievement reveal adapts to the peach theme ([#744](https://github.com/AntonioVentilii/vici-app/issues/744)) ([e379d89](https://github.com/AntonioVentilii/vici-app/commit/e379d89094507feda7c6e9bedd447db894e066ee)), closes [#740](https://github.com/AntonioVentilii/vici-app/issues/740)
* **tournament:** actually pay the prize on claim (inline ledger transfer) ([#631](https://github.com/AntonioVentilii/vici-app/issues/631)) ([15269f0](https://github.com/AntonioVentilii/vici-app/commit/15269f09eef899338c55be1e76627eefd802c050))
* **tournament:** size prize awards in base units via parseToken ([#612](https://github.com/AntonioVentilii/vici-app/issues/612)) ([d81eb3e](https://github.com/AntonioVentilii/vici-app/commit/d81eb3e0a6c633105fc37561ff3791f20bce2798))
* **ui:** adaptive tokens for all remaining theme-following surfaces ([#449](https://github.com/AntonioVentilii/vici-app/issues/449)) ([879386e](https://github.com/AntonioVentilii/vici-app/commit/879386e96d48c70e10d358902c39e6980c967c76))
* **ui:** align shared Button to design pill shape + 14px type ([#460](https://github.com/AntonioVentilii/vici-app/issues/460)) ([2685ffa](https://github.com/AntonioVentilii/vici-app/commit/2685ffa208ea5b0a55830c1f4b3a304a599e0920))
* **ui:** drive bottom-sheet keyboard inset + prune orphaned i18n key ([#383](https://github.com/AntonioVentilii/vici-app/issues/383)) ([4da70cf](https://github.com/AntonioVentilii/vici-app/commit/4da70cf3968bf3cf49da10f29226cdbf43df280c))
* **ui:** legible disabled button labels in Safari/iOS (global root-cause) ([#422](https://github.com/AntonioVentilii/vici-app/issues/422)) ([d4e9817](https://github.com/AntonioVentilii/vici-app/commit/d4e981786bb2ced5010c6333f999d598f43592f9))
* **ui:** lift bottom sheet above on-screen keyboard via --kb-inset ([#365](https://github.com/AntonioVentilii/vici-app/issues/365)) ([f2e169b](https://github.com/AntonioVentilii/vici-app/commit/f2e169b7f5d541365ec32279e77f7a647dedd060))
* **ui:** point dash-window active tab at the themed elevated token ([#596](https://github.com/AntonioVentilii/vici-app/issues/596)) ([6c84ba1](https://github.com/AntonioVentilii/vici-app/commit/6c84ba103e32f480818ff9b6f1ef16c91c0a7c33))
* **ui:** semantic green/red rgba() track adaptive --yes/--no ([#450](https://github.com/AntonioVentilii/vici-app/issues/450)) ([51c5055](https://github.com/AntonioVentilii/vici-app/commit/51c5055e9e611190a8032a36c4cecc5a32ba74fb))
* **ui:** size full-screen overlays to the dynamic viewport (dvh) so iOS chrome doesn't clip them ([#531](https://github.com/AntonioVentilii/vici-app/issues/531)) ([cf269f3](https://github.com/AntonioVentilii/vici-app/commit/cf269f3c8e9e6b520b7a5ddd7963957c6931e856))
* **ui:** transparent borderless appbar icon buttons ([#338](https://github.com/AntonioVentilii/vici-app/issues/338)) ([1155fac](https://github.com/AntonioVentilii/vici-app/commit/1155facd63defb51601460029750e395fd44c6b1))
* **ui:** unify overlay body-scroll-lock onto the declarative :has() approach ([#633](https://github.com/AntonioVentilii/vici-app/issues/633)) ([d8710be](https://github.com/AntonioVentilii/vici-app/commit/d8710be810a62978fa74c95e3dab3c5f97c1092b))
* **vxp:** remove gross-payout floor that blocked favorites at min stake ([#187](https://github.com/AntonioVentilii/vici-app/issues/187)) ([adf20c4](https://github.com/AntonioVentilii/vici-app/commit/adf20c4bb2c0a493ccb8350dff2a998a7a23f76c))
* **vxp:** show "&lt;1" for sub-1 favourite wins instead of over-promising +1 (closes [#188](https://github.com/AntonioVentilii/vici-app/issues/188)) ([#511](https://github.com/AntonioVentilii/vici-app/issues/511)) ([a16a2d1](https://github.com/AntonioVentilii/vici-app/commit/a16a2d192c2bd3ad8765146f65e1de399bc29374))
* **worlds:** allow university mail.* student domains (consumer-gate fix) + list mail.polimi.it ([#503](https://github.com/AntonioVentilii/vici-app/issues/503)) ([b9ca6c1](https://github.com/AntonioVentilii/vici-app/commit/b9ca6c12b36705ff4a32b42a65c4a5c1299c8727))
* **worlds:** await submitSchool handler (fixes submissionId-undefined trap) ([#506](https://github.com/AntonioVentilii/vici-app/issues/506)) ([e8bb997](https://github.com/AntonioVentilii/vici-app/commit/e8bb997c9732cfcd646f63dd9fab0b59904d0e31))
* **worlds:** pay podium prizes in base units, not raw whole-VXP ints ([#615](https://github.com/AntonioVentilii/vici-app/issues/615)) ([e98eba7](https://github.com/AntonioVentilii/vici-app/commit/e98eba7b0e32643672598b8e225befa2d9f5f636))
* **worlds:** read controllers-scoped server collections as a controller (fixes 'relay not configured') ([#523](https://github.com/AntonioVentilii/vici-app/issues/523)) ([3cf139f](https://github.com/AntonioVentilii/vici-app/commit/3cf139f9a40e69b265f074f8270ba98d6637afd7))
* **worlds:** render SVG flags on country detail surfaces ([#725](https://github.com/AntonioVentilii/vici-app/issues/725)) ([a5a7da9](https://github.com/AntonioVentilii/vici-app/commit/a5a7da9e6033e454fe61d0fdca7907a355010ab7))


### Performance Improvements

* **ci:** use content cache strategy for prettier/eslint on CI ([#289](https://github.com/AntonioVentilii/vici-app/issues/289)) ([ba7d777](https://github.com/AntonioVentilii/vici-app/commit/ba7d7771ba13099f11e6fa1ec512cfe758976e0a))
* **derived:** share one marketById map across resolved-positions + inbox ([#634](https://github.com/AntonioVentilii/vici-app/issues/634)) ([4a3c45c](https://github.com/AntonioVentilii/vici-app/commit/4a3c45c1af62481d54dcee7872d231ad25dc3445))
* **derived:** stop re-mapping leaderboard/standings/avatar on unrelated userStore ticks ([#635](https://github.com/AntonioVentilii/vici-app/issues/635)) ([1895d8c](https://github.com/AntonioVentilii/vici-app/commit/1895d8ca1e0f39e9e1a4e9056a78327daa7433c7))
* **dev:** pre-bundle @lucide/svelte to restore fast dev navigation ([#431](https://github.com/AntonioVentilii/vici-app/issues/431)) ([20a38d9](https://github.com/AntonioVentilii/vici-app/commit/20a38d97e325c99f7e821ccaff3c42c4d381ed3d))
* **flow:** drive midnight rollover off the shared minute tick, not a 1s interval ([#639](https://github.com/AntonioVentilii/vici-app/issues/639)) ([8fcce6d](https://github.com/AntonioVentilii/vici-app/commit/8fcce6de5735fc79c67551783c980d076f4ec748))
* **leaderboard:** skip redundant self-row profile hydration (follow-up to [#436](https://github.com/AntonioVentilii/vici-app/issues/436)) ([#439](https://github.com/AntonioVentilii/vici-app/issues/439)) ([78e7534](https://github.com/AntonioVentilii/vici-app/commit/78e75342f1ab1ef1bb0b2915fa1253b00bfa0f8c))
* **loaders:** defer social/discovery loaders past first paint ([#437](https://github.com/AntonioVentilii/vici-app/issues/437)) ([ace8d98](https://github.com/AntonioVentilii/vici-app/commit/ace8d98c8f012d8e13edfd5033c12130a8b05423))
* **markets:** order-book-free fetch for set-only consumers (positions, trade history, calibration) ([#434](https://github.com/AntonioVentilii/vici-app/issues/434)) ([1814fcb](https://github.com/AntonioVentilii/vici-app/commit/1814fcbc4796d0caa34d0aac96c195f3c90914bf))
* **markets:** progressive lite-then-enrich list load + drop 1s poll ([#451](https://github.com/AntonioVentilii/vici-app/issues/451)) ([87d8753](https://github.com/AntonioVentilii/vici-app/commit/87d8753d6d0f947778588c9d5f68f4446517541c))
* **standings:** stop the dash from fanning out every ranked profile ([#436](https://github.com/AntonioVentilii/vici-app/issues/436)) ([3869173](https://github.com/AntonioVentilii/vici-app/commit/386917336396926b6499936d6de81d201d9dd2d6))


### Documentation

* **design:** reconcile screen roster + onboarding flow ([#193](https://github.com/AntonioVentilii/vici-app/issues/193)) ([86baa1d](https://github.com/AntonioVentilii/vici-app/commit/86baa1dcdeac7e70ee3099b976d3a906829727f4))
* drop design-prototype references from code comments ([#514](https://github.com/AntonioVentilii/vici-app/issues/514)) ([6405fb9](https://github.com/AntonioVentilii/vici-app/commit/6405fb9951b7960f32423e1707f6c64889a8a960))
* **flow:** favourite-team country boost isn't onboarding-only ([#708](https://github.com/AntonioVentilii/vici-app/issues/708)) ([bfac2c4](https://github.com/AntonioVentilii/vici-app/commit/bfac2c463c087fd5e8579d37a24f0c4ff015e0dc))
* **landing:** correct podium min-height comment rationale ([#464](https://github.com/AntonioVentilii/vici-app/issues/464)) ([688ee5f](https://github.com/AntonioVentilii/vici-app/commit/688ee5f8cbefcaf6d61a226508d362251211f70a))
* migration analysis — Juno → Supabase (keep icdc-core) ([#561](https://github.com/AntonioVentilii/vici-app/issues/561)) ([25dfc9c](https://github.com/AntonioVentilii/vici-app/commit/25dfc9c70364ccf75b61c2271a812d944d8c172d))
* **reusability:** restore WorldCupRecapCard market-row description ([#262](https://github.com/AntonioVentilii/vici-app/issues/262)) ([5e21ce5](https://github.com/AntonioVentilii/vici-app/commit/5e21ce5f322ed9838f01654cbf978154da0bf87a))


### Styles

* **authn:** pill sign-in buttons matching the prototype ([#221](https://github.com/AntonioVentilii/vici-app/issues/221)) ([9041a4d](https://github.com/AntonioVentilii/vici-app/commit/9041a4df74e9a5abbedf11491beb0baeb68737d0))
* **flow:** drop the now-dead global fade-in keyframe ([#469](https://github.com/AntonioVentilii/vici-app/issues/469)) ([2b74074](https://github.com/AntonioVentilii/vici-app/commit/2b74074cd8fdb291ec630dfc6329405dde8d3db1))
* **flow:** match prototype on the stake-ladder block ([#251](https://github.com/AntonioVentilii/vici-app/issues/251)) ([72cbf70](https://github.com/AntonioVentilii/vici-app/commit/72cbf709a7a3ae25b4bb598a4636545dbbcb6113))
* **flow:** port the resolution block layout to the prototype ([#253](https://github.com/AntonioVentilii/vici-app/issues/253)) ([898f580](https://github.com/AntonioVentilii/vici-app/commit/898f5806e561cd64000cf711398b622737596a8a))
* **flow:** port the who's-calling split to the prototype ([#255](https://github.com/AntonioVentilii/vici-app/issues/255)) ([8437135](https://github.com/AntonioVentilii/vici-app/commit/84371351aa4da00de99253b455627aa1d2c24fdd))
* **flow:** un-box the community read + match prototype headline ([#254](https://github.com/AntonioVentilii/vici-app/issues/254)) ([654b4db](https://github.com/AntonioVentilii/vici-app/commit/654b4db7542ad6a2d351ce7d55e227618a6bf040))
* **frontend:** correct design token scale, radii, motion timing and theme contrast ([#267](https://github.com/AntonioVentilii/vici-app/issues/267)) ([ff2dcc8](https://github.com/AntonioVentilii/vici-app/commit/ff2dcc8062a6795d8d7aa980199981505c8cf6cd))
* **settings:** align row primitives to settings spec ([#395](https://github.com/AntonioVentilii/vici-app/issues/395)) ([b2768a4](https://github.com/AntonioVentilii/vici-app/commit/b2768a41b60123bf529164b072746e2a4570f308))


### Miscellaneous Chores

* **dash:** remove dead legacy dashboard CSS superseded by the rebuilt dash ([#653](https://github.com/AntonioVentilii/vici-app/issues/653)) ([3de0e6d](https://github.com/AntonioVentilii/vici-app/commit/3de0e6de343c7be0a593fc3d7b4f2d8ba6bea33d))
* **deps:** migrate lucide-svelte → @lucide/svelte ([#415](https://github.com/AntonioVentilii/vici-app/issues/415)) ([cd83bb6](https://github.com/AntonioVentilii/vici-app/commit/cd83bb60e190f56bfa8cc5ff4ae98eff2d16dd14))
* drop console.log + remove MouseEvent type-launder ([#636](https://github.com/AntonioVentilii/vici-app/issues/636)) ([aa541fc](https://github.com/AntonioVentilii/vici-app/commit/aa541fc551c112063c5011a207a5aedfde019101))
* **flow:** remove orphaned FLOW_MILESTONES ladder and i18n keys ([#311](https://github.com/AntonioVentilii/vici-app/issues/311)) ([d65e6a0](https://github.com/AntonioVentilii/vici-app/commit/d65e6a008bc3bfd71b5dafe0aabc6f4e22da429f))
* **frontend:** note pending additional locale support ([#269](https://github.com/AntonioVentilii/vici-app/issues/269)) ([ffeef4f](https://github.com/AntonioVentilii/vici-app/commit/ffeef4ff984a2f1697526b17ce9d7323beffa20b))
* **i18n:** remove orphaned market.detail.closed.resolved key ([#411](https://github.com/AntonioVentilii/vici-app/issues/411)) ([b4fed30](https://github.com/AntonioVentilii/vici-app/commit/b4fed300c0271d46e44472eb877e32d175698f9a))
* **i18n:** reword passwordless copy to clear GitGuardian false positive ([#477](https://github.com/AntonioVentilii/vici-app/issues/477)) ([0c24d87](https://github.com/AntonioVentilii/vici-app/commit/0c24d876965ec78cfb5be6301f5dbf49a236402b))
* **i18n:** route remaining bare text + drop orphaned keys ([#346](https://github.com/AntonioVentilii/vici-app/issues/346)) ([338fb4a](https://github.com/AntonioVentilii/vici-app/commit/338fb4af138354a55e1bfa4a6ec47295be3f1a26))
* **markets:** add explicit resolution clause to market deck data ([#666](https://github.com/AntonioVentilii/vici-app/issues/666)) ([c09077f](https://github.com/AntonioVentilii/vici-app/commit/c09077fdb7a28dca00b184012d665e68ea08f405))
* **npm-deps-dev:** bump @pkgr/core from 0.2.9 to 0.2.10 ([#574](https://github.com/AntonioVentilii/vici-app/issues/574)) ([8815566](https://github.com/AntonioVentilii/vici-app/commit/88155662e3bd8f51b2fa455aec6b5d68caaff68d))
* **npm-deps-dev:** bump @sveltejs/kit from 2.60.1 to 2.61.1 ([#567](https://github.com/AntonioVentilii/vici-app/issues/567)) ([6a3cc7c](https://github.com/AntonioVentilii/vici-app/commit/6a3cc7cdc8a94af31f95c4cc9e99f38228ff4337))
* **npm-deps-dev:** bump @vitest/eslint-plugin from 1.6.17 to 1.6.19 ([#573](https://github.com/AntonioVentilii/vici-app/issues/573)) ([1044ed3](https://github.com/AntonioVentilii/vici-app/commit/1044ed38df64769b3269d13e466d48c13b50fd32))
* **npm-deps-dev:** bump brace-expansion from 1.1.14 to 1.1.15 ([#568](https://github.com/AntonioVentilii/vici-app/issues/568)) ([d5a2a88](https://github.com/AntonioVentilii/vici-app/commit/d5a2a889cef107e3b0fa5102e0d5dc0c4f54dc1f))
* **npm-deps-dev:** bump enhanced-resolve from 5.21.3 to 5.23.0 ([#569](https://github.com/AntonioVentilii/vici-app/issues/569)) ([2f7068b](https://github.com/AntonioVentilii/vici-app/commit/2f7068b8e0820c56b9e3ae855221d8cc609ad999))
* **npm-deps-dev:** bump eslint-module-utils from 2.12.1 to 2.13.0 ([#572](https://github.com/AntonioVentilii/vici-app/issues/572)) ([2cbbb06](https://github.com/AntonioVentilii/vici-app/commit/2cbbb062a3de16e700b1c6b146fdfb5196d85bf0))
* **npm-deps-dev:** bump hasown from 2.0.3 to 2.0.4 ([#570](https://github.com/AntonioVentilii/vici-app/issues/570)) ([fde19c7](https://github.com/AntonioVentilii/vici-app/commit/fde19c7dd5357338f3e0bb036514d7878cc879b3))
* **npm-deps-dev:** bump postcss from 8.5.14 to 8.5.15 ([#203](https://github.com/AntonioVentilii/vici-app/issues/203)) ([472b758](https://github.com/AntonioVentilii/vici-app/commit/472b7588683d612d09695a891ec3dd85eec65a3a))
* **npm-deps-dev:** bump prettier-plugin-svelte from 3.5.2 to 4.0.1 ([#205](https://github.com/AntonioVentilii/vici-app/issues/205)) ([a459870](https://github.com/AntonioVentilii/vici-app/commit/a4598705ec85317b2282803b438a45446901839e))
* **npm-deps-dev:** bump svelte from 5.55.7 to 5.55.9 ([#210](https://github.com/AntonioVentilii/vici-app/issues/210)) ([aa0fb98](https://github.com/AntonioVentilii/vici-app/commit/aa0fb98bc440534d187054671dd1d3a68de44146))
* **npm-deps-dev:** bump svelte-eslint-parser from 1.6.1 to 1.8.0 ([#575](https://github.com/AntonioVentilii/vici-app/issues/575)) ([8f67715](https://github.com/AntonioVentilii/vici-app/commit/8f67715af3cd169b8ecc638d288d056c0fa7e1c3))
* **npm-deps-dev:** bump synckit from 0.11.12 to 0.11.13 ([#571](https://github.com/AntonioVentilii/vici-app/issues/571)) ([16b2a9d](https://github.com/AntonioVentilii/vici-app/commit/16b2a9d232f65cc0443d287fbd4956d56818a7c1))
* **npm-deps:** bump @sveltejs/acorn-typescript from 1.0.9 to 1.0.10 ([#209](https://github.com/AntonioVentilii/vici-app/issues/209)) ([95ad739](https://github.com/AntonioVentilii/vici-app/commit/95ad739a8d3a67f46234f91b4a195bbb928fc4e3))
* **npm-deps:** bump idb-keyval from 6.2.2 to 6.2.4 ([#207](https://github.com/AntonioVentilii/vici-app/issues/207)) ([799274f](https://github.com/AntonioVentilii/vici-app/commit/799274ff5f442ff9a2342499e452196f6c189891))
* **portfolio:** drop the decorative chart action from the header ([#654](https://github.com/AntonioVentilii/vici-app/issues/654)) ([824befd](https://github.com/AntonioVentilii/vici-app/commit/824befdaaa72508f2a9769a69e79fa788417ac5f))
* remove orphaned getFriendActivities helper ([#409](https://github.com/AntonioVentilii/vici-app/issues/409)) ([d616d89](https://github.com/AntonioVentilii/vici-app/commit/d616d89638e16182544406c57b39fd8840d9b7e7))
* remove stale source-reference comments ([#330](https://github.com/AntonioVentilii/vici-app/issues/330)) ([47d63bf](https://github.com/AntonioVentilii/vici-app/commit/47d63bfec08bf3c4793a4df0e868ecb31f883803))
* **settings:** remove the Flow-deck category setting ([#676](https://github.com/AntonioVentilii/vici-app/issues/676)) ([b144da4](https://github.com/AntonioVentilii/vici-app/commit/b144da44d0ae9dc335972b9c79cdbc636f2d3d72))
* strip external-design-source citations from comments ([#406](https://github.com/AntonioVentilii/vici-app/issues/406)) ([4d67a36](https://github.com/AntonioVentilii/vici-app/commit/4d67a36d15cfe56849d4c2265d0c1725ccb7a3aa))
* **ui:** drop dead BottomSheet keyframe + tokenize NotifBell badge color ([#629](https://github.com/AntonioVentilii/vici-app/issues/629)) ([54762e1](https://github.com/AntonioVentilii/vici-app/commit/54762e198a4ba2604b754eafab300b53bcd3baef))
* **ui:** remove orphaned Juno starter Table + Delete primitives ([#598](https://github.com/AntonioVentilii/vici-app/issues/598)) ([179221b](https://github.com/AntonioVentilii/vici-app/commit/179221bd63c9292142d6fac41467860cf0be5ab1))
* Update ICDC declarations ([98cafc1](https://github.com/AntonioVentilii/vici-app/commit/98cafc1b2643318316e0548e64603b30293c2593))
* Update ICDC declarations ([12a2e3f](https://github.com/AntonioVentilii/vici-app/commit/12a2e3fea4f3588d5d52db22d9e1171d1972222e))
* Update ICDC declarations ([60fecf9](https://github.com/AntonioVentilii/vici-app/commit/60fecf955f4c7e5a1254dccb53794401125d6831))
* Update ICDC declarations ([32292ad](https://github.com/AntonioVentilii/vici-app/commit/32292adf3e92dce73e60a3489230bbf80455e190))
* Update ICDC declarations ([fdf4d56](https://github.com/AntonioVentilii/vici-app/commit/fdf4d56d1427414d28811bbbe516592b14a9e535))


### Code Refactoring

* **arena:** extract FriendsTab sheets onto the shared BottomSheet ([#619](https://github.com/AntonioVentilii/vici-app/issues/619)) ([06bf390](https://github.com/AntonioVentilii/vici-app/commit/06bf3904ae7f4b02cf041105e754444e6ec51391))
* **arena:** extract RankedRow from FriendsTab ([#510](https://github.com/AntonioVentilii/vici-app/issues/510)) ([f1454df](https://github.com/AntonioVentilii/vici-app/commit/f1454dfe48e5a4de89284339d38ce8fc507b51cb))
* **arena:** rename Social surface to Arena ([#190](https://github.com/AntonioVentilii/vici-app/issues/190)) ([8d1d4bb](https://github.com/AntonioVentilii/vici-app/commit/8d1d4bb45aafb8d49c5c2170f4e61571bb6b203e))
* **authn:** retire unused flat sign-in button variant ([#376](https://github.com/AntonioVentilii/vici-app/issues/376)) ([e9b48c5](https://github.com/AntonioVentilii/vici-app/commit/e9b48c559ccfd901fbd2cb2c99398c8720d786cc))
* **battles:** de-dup — league battles live under Leagues only ([#212](https://github.com/AntonioVentilii/vici-app/issues/212)) ([9fd457a](https://github.com/AntonioVentilii/vici-app/commit/9fd457a95004cc6cff8f3c2821710c21190fce5b))
* **battles:** rename Bouts to Battles end to end ([#194](https://github.com/AntonioVentilii/vici-app/issues/194)) ([b33457b](https://github.com/AntonioVentilii/vici-app/commit/b33457b4618adabe8ef78aba9522c5d2982841f8))
* centralize contact emails into shared constants ([#336](https://github.com/AntonioVentilii/vici-app/issues/336)) ([b917572](https://github.com/AntonioVentilii/vici-app/commit/b9175726bbda412c04d938cae89199f6ab6906fb))
* **contact:** public contact inbox is info@ (was support@) ([#719](https://github.com/AntonioVentilii/vici-app/issues/719)) ([aa5ba20](https://github.com/AntonioVentilii/vici-app/commit/aa5ba206ffa8efa8608bba3680895e9d7c6440bc))
* **css:** dedupe flow-card styles + danger-token sweep ([#345](https://github.com/AntonioVentilii/vici-app/issues/345)) ([c5ee2a8](https://github.com/AntonioVentilii/vici-app/commit/c5ee2a8863738027a46b017fdc30c7d2efac3799))
* **dash:** extract DashPage sections into subcomponents ([#622](https://github.com/AntonioVentilii/vici-app/issues/622)) ([71ff9e3](https://github.com/AntonioVentilii/vici-app/commit/71ff9e36457cc1e40ddfa41e908308cb75e47cf9))
* **flow-art:** extract palette + WC constants into *.constants.ts ([#513](https://github.com/AntonioVentilii/vici-app/issues/513)) ([2f047b5](https://github.com/AntonioVentilii/vici-app/commit/2f047b51a88307ee4d203b7312daee3e871b8a49))
* **flow-art:** split flow-art.utils into a flow-art/ module folder ([#519](https://github.com/AntonioVentilii/vici-app/issues/519)) ([da65df0](https://github.com/AntonioVentilii/vici-app/commit/da65df0dc47f9a849021ef603a15e5aa63dc1449))
* **flow:** extract FlowCardBack into section subcomponents ([#249](https://github.com/AntonioVentilii/vici-app/issues/249)) ([5ded494](https://github.com/AntonioVentilii/vici-app/commit/5ded4949bdee9a6ee7023897a0abde9b71b0bea9))
* **flow:** extract FlowMode session helpers ([#626](https://github.com/AntonioVentilii/vici-app/issues/626)) ([84f86dd](https://github.com/AntonioVentilii/vici-app/commit/84f86dde705894cac5a621c854cdbdcf0dc0624f))
* **format:** add probabilityToPercent and converge inline Math.round(prob*100) ([#638](https://github.com/AntonioVentilii/vici-app/issues/638)) ([fae3e2b](https://github.com/AntonioVentilii/vici-app/commit/fae3e2be15856690bde6460df81548435a34f9cd))
* **inbox:** drive arrival toasts from NotifToastHost, not a module-scope subscription ([#617](https://github.com/AntonioVentilii/vici-app/issues/617)) ([d583c40](https://github.com/AntonioVentilii/vici-app/commit/d583c405cf1e572085db9c139535356981eaceb3))
* **landing:** WC favourite flags via CountryFlag SVG (no emoji) ([#216](https://github.com/AntonioVentilii/vici-app/issues/216)) ([2807f2f](https://github.com/AntonioVentilii/vici-app/commit/2807f2faf3d73f949e5c7919b261d35027211064))
* **layout:** add PageScaffold and adopt on core pages ([#191](https://github.com/AntonioVentilii/vici-app/issues/191)) ([d53baa0](https://github.com/AntonioVentilii/vici-app/commit/d53baa00c92f727642f1b65ee158698625367ec9))
* **layout:** consolidate all screen headers on ScreenHeader ([#394](https://github.com/AntonioVentilii/vici-app/issues/394)) ([2faec8b](https://github.com/AntonioVentilii/vici-app/commit/2faec8beb285f516cce35f59eef1d3d2cdfc0080))
* **layout:** single compact ScreenHeader at all widths ([#392](https://github.com/AntonioVentilii/vici-app/issues/392)) ([b641dfd](https://github.com/AntonioVentilii/vici-app/commit/b641dfd34594ccb94006f682da1ea9def7ba61e1))
* **leagues:** drop dead leaguesCreateIntent store ([#236](https://github.com/AntonioVentilii/vici-app/issues/236)) ([c3f9c3a](https://github.com/AntonioVentilii/vici-app/commit/c3f9c3a6ac79ad86cc3cb5d4a44f05aaebbd7db8))
* **leagues:** league-detail redesign — tappable rows, member sheet, recruit state ([#201](https://github.com/AntonioVentilii/vici-app/issues/201)) ([0c0c5e0](https://github.com/AntonioVentilii/vici-app/commit/0c0c5e06b63a5da8f40b128341f91a3cfd93439b))
* **leagues:** split AffiliationPickerModal into step components ([#623](https://github.com/AntonioVentilii/vici-app/issues/623)) ([31bb34a](https://github.com/AntonioVentilii/vici-app/commit/31bb34a45af7da1352934218bf8e1f993d5083ec))
* **market:** extract FlowCardFooter from FlowCard ([#180](https://github.com/AntonioVentilii/vici-app/issues/180)) ([33cb879](https://github.com/AntonioVentilii/vici-app/commit/33cb8794892a7de116f467d5be8cac1bed1117e4))
* **market:** flow + market-detail polish pass ([#211](https://github.com/AntonioVentilii/vici-app/issues/211)) ([6f8c9a0](https://github.com/AntonioVentilii/vici-app/commit/6f8c9a0a643253ebb145b43879fa8ceffc4cb201))
* **market:** single settlement-outcome parser + DAY_IN_MS ([#632](https://github.com/AntonioVentilii/vici-app/issues/632)) ([5b517af](https://github.com/AntonioVentilii/vici-app/commit/5b517af9035c01f439b1cb8b99731e1e460bb919))
* **markets:** remove legacy /markets list, redirect to canonical ([#352](https://github.com/AntonioVentilii/vici-app/issues/352)) ([4689816](https://github.com/AntonioVentilii/vici-app/commit/46898160d8ed4acd66818bc90a529ce6869944c3))
* **onboarding:** drop coloured box behind country flags ([#197](https://github.com/AntonioVentilii/vici-app/issues/197)) ([ae89ef9](https://github.com/AntonioVentilii/vici-app/commit/ae89ef96a807b0e0715f37c37702c497959b61b1))
* **onboarding:** match design — Veni/Vidi/Vici tracker, curated handles, starter pack ([#202](https://github.com/AntonioVentilii/vici-app/issues/202)) ([891616a](https://github.com/AntonioVentilii/vici-app/commit/891616a93b3c828db9c794b7205395e1214d27fd))
* **onboarding:** move +layout handoff drain into a service ([#640](https://github.com/AntonioVentilii/vici-app/issues/640)) ([95a8a25](https://github.com/AntonioVentilii/vici-app/commit/95a8a258d948ffead9e2028bb58be3fa3c54e667))
* **profile:** drop the level-bar / identity-stats card from the hero ([#656](https://github.com/AntonioVentilii/vici-app/issues/656)) ([c26fbb0](https://github.com/AntonioVentilii/vici-app/commit/c26fbb0ed3aa67b5ac187d265eae37d748facbc0))
* **profile:** relabel affiliation slots with personal framing ([#196](https://github.com/AntonioVentilii/vici-app/issues/196)) ([fc45435](https://github.com/AntonioVentilii/vici-app/commit/fc45435eabfed841adf3f73bd96c25b812146c7a))
* **satellite:** drop dead tournament param from round propagation ([#628](https://github.com/AntonioVentilii/vici-app/issues/628)) ([54899dd](https://github.com/AntonioVentilii/vici-app/commit/54899dd80c2161c2aee1023ed71eb86b7da9ed82))
* **satellite:** drop snake_case wire workaround (Vec now serialises camelCase) ([#581](https://github.com/AntonioVentilii/vici-app/issues/581)) ([73df108](https://github.com/AntonioVentilii/vici-app/commit/73df108968bb84397dd7ff67d3922bafdde67272))
* **satellite:** extract mutateOwnProfile for version-locked profile writes ([#620](https://github.com/AntonioVentilii/vici-app/issues/620)) ([798f0c7](https://github.com/AntonioVentilii/vici-app/commit/798f0c763ccb1e16174969b6e8f0a94019ed21a8))
* **satellite:** extract shared vxp-payout.utils ([#609](https://github.com/AntonioVentilii/vici-app/issues/609)) ([90f2a91](https://github.com/AntonioVentilii/vici-app/commit/90f2a9162d670f20045476c596d4537d9f903823))
* **satellite:** no hand-rolled IDL — derive Candid types from generated factories ([#583](https://github.com/AntonioVentilii/vici-app/issues/583)) ([72d0ac0](https://github.com/AntonioVentilii/vici-app/commit/72d0ac0615b09209d25bdf543b25fe87bf747bdd))
* **satellite:** single affiliation-rank comparator in cohort.services ([#611](https://github.com/AntonioVentilii/vici-app/issues/611)) ([fc998a0](https://github.com/AntonioVentilii/vici-app/commit/fc998a0164731204ae4de2c876a3b9a267092acf))
* **satellite:** use shared monthAnchorFromMs in worlds-podium ([#616](https://github.com/AntonioVentilii/vici-app/issues/616)) ([0c9c90a](https://github.com/AntonioVentilii/vici-app/commit/0c9c90a14b492ab7f0891d96aa59b53ed1c732fa))
* **theme:** relabel Peach appearance as Coral ([#195](https://github.com/AntonioVentilii/vici-app/issues/195)) ([27f1cae](https://github.com/AntonioVentilii/vici-app/commit/27f1cae8ca6f8c23dfe6c790abb10119422dcac8))
* **tokens:** fill 10/11px type-scale gap + settle 16px radius ([#185](https://github.com/AntonioVentilii/vici-app/issues/185)) ([2b4cc0c](https://github.com/AntonioVentilii/vici-app/commit/2b4cc0c633653e5b0a3de54a65ae73be20e0b952))
* **tokens:** normalize exact letter-spacing + easing literals to tokens ([#182](https://github.com/AntonioVentilii/vici-app/issues/182)) ([66ea9c7](https://github.com/AntonioVentilii/vici-app/commit/66ea9c7ce65ecf53da3a64ea047b303a738d33c3))
* **tokens:** normalize exact transition durations to --d-* tokens ([#183](https://github.com/AntonioVentilii/vici-app/issues/183)) ([c8adfb3](https://github.com/AntonioVentilii/vici-app/commit/c8adfb3fc79d48a391e2001f0960fe5bb0c89418))
* **tokens:** normalize pill radius literals to --r-pill ([#181](https://github.com/AntonioVentilii/vici-app/issues/181)) ([f75158c](https://github.com/AntonioVentilii/vici-app/commit/f75158c8187aacd03f829a9ca97133f1bc905850))
* **tokens:** normalize remaining exact tracking/radius/type literals ([#184](https://github.com/AntonioVentilii/vici-app/issues/184)) ([fa3aa7f](https://github.com/AntonioVentilii/vici-app/commit/fa3aa7f51e10a2328671ce8b3e2aab606c557ca8))
* **ui:** consolidate duplicated primitives ([#342](https://github.com/AntonioVentilii/vici-app/issues/342)) ([9c157b5](https://github.com/AntonioVentilii/vici-app/commit/9c157b5702eafc95442ac52d7cffa4bab2a1c228))
* **ui:** use lucide X for modal/dialog close + align Notifications to the danger token ([#621](https://github.com/AntonioVentilii/vici-app/issues/621)) ([2b341a3](https://github.com/AntonioVentilii/vici-app/commit/2b341a3b24e037a8d31fdc412d82ab5ff3d9d242))
* **utils:** consolidate clearing-event predicates + price decode ([#602](https://github.com/AntonioVentilii/vici-app/issues/602)) ([1719266](https://github.com/AntonioVentilii/vici-app/commit/171926605d877e5648f5d0d3ddeb1eb606d00186))
* **utils:** consolidate relative-time formatters into format.utils ([#618](https://github.com/AntonioVentilii/vici-app/issues/618)) ([4b25987](https://github.com/AntonioVentilii/vici-app/commit/4b25987fdef74c48cb3d9459c630323ac5774abf))
* **utils:** extract shared withTimeout into async.utils ([#607](https://github.com/AntonioVentilii/vici-app/issues/607)) ([bd715fc](https://github.com/AntonioVentilii/vici-app/commit/bd715fc632e0d61ae49c35e4082be204bbe9b9f5))
* **vxp:** shared vxp-holdings derived store ([#613](https://github.com/AntonioVentilii/vici-app/issues/613)) ([f554560](https://github.com/AntonioVentilii/vici-app/commit/f5545609f469b173d14b48b72b00efc1bc90cfb6))
* **wallet:** hoist WalletPage feed + weekly-delta shaping into derived ([#657](https://github.com/AntonioVentilii/vici-app/issues/657)) ([8019251](https://github.com/AntonioVentilii/vici-app/commit/8019251290fb69ad6437649a4eba8e5bd2c8268c))
* **worlds:** extract WorldsPodiumCard (dedup University/Country) ([#627](https://github.com/AntonioVentilii/vici-app/issues/627)) ([6a68cd7](https://github.com/AntonioVentilii/vici-app/commit/6a68cd7869bc94db5b76c07f9a7daaaf63f41355))
* **worlds:** match school domains before the consumer blocklist (fixes live.&lt;uni&gt; student mail) ([#517](https://github.com/AntonioVentilii/vici-app/issues/517)) ([c5fa316](https://github.com/AntonioVentilii/vici-app/commit/c5fa31604d7fdb719a9d2d1ccd82b528f88d4b6f))
* **worlds:** reuse monthAnchorFromMs + lift affiliationDaysLeft to utils ([#630](https://github.com/AntonioVentilii/vici-app/issues/630)) ([28265ff](https://github.com/AntonioVentilii/vici-app/commit/28265ff578d29cffb1ff166f4473bb31eaea68a5))
* **worlds:** single affiliation-chip style helper + fix cream fallback ([#637](https://github.com/AntonioVentilii/vici-app/issues/637)) ([9943b85](https://github.com/AntonioVentilii/vici-app/commit/9943b856536803a128325524406cc8ff7ccfde3b))
* **worlds:** single affiliation-rank comparator ([#614](https://github.com/AntonioVentilii/vici-app/issues/614)) ([dd7b24a](https://github.com/AntonioVentilii/vici-app/commit/dd7b24ab5f22e9e8bea106cefeb76e08674f301a))


### Continuous Integration

* build satellite functions with the pinned CLI in upgrade & publish ([#538](https://github.com/AntonioVentilii/vici-app/issues/538)) ([dbf1b23](https://github.com/AntonioVentilii/vici-app/commit/dbf1b232603761e81da026e743939ddaea0c9b36))
* bump pinned @junobuild/cli to 0.15.5 (cli[#515](https://github.com/AntonioVentilii/vici-app/issues/515) fix) ([#554](https://github.com/AntonioVentilii/vici-app/issues/554)) ([50f572a](https://github.com/AntonioVentilii/vici-app/commit/50f572a4ba4d004cf086ea105d9c690ee9e6fbf5))
* **checks:** cache prettier + eslint across format/lint/satellite-schema jobs ([#256](https://github.com/AntonioVentilii/vici-app/issues/256)) ([3d85d7b](https://github.com/AntonioVentilii/vici-app/commit/3d85d7b072fb17612564f62d738c617961fff2dd))
* deploy hosting + upgrade functions on every push to main ([#532](https://github.com/AntonioVentilii/vici-app/issues/532)) ([8b766a9](https://github.com/AntonioVentilii/vici-app/commit/8b766a95329e418ddb73f8d514bffe2f14ffa4c9))
* **deploy:** prune stale hosting assets on every deploy ([#712](https://github.com/AntonioVentilii/vici-app/issues/712)) ([6af38f2](https://github.com/AntonioVentilii/vici-app/commit/6af38f2e44c8529a35461b7569f9292a4dedab9d))
* **deploy:** run deploy automatically only on version tags ([#758](https://github.com/AntonioVentilii/vici-app/issues/758)) ([106de91](https://github.com/AntonioVentilii/vici-app/commit/106de9198937f0eeb86aa27edb03af8d3bff89cf))
* drop push-triggered config.yml — make `config apply` manual ([#593](https://github.com/AntonioVentilii/vici-app/issues/593)) ([39d8edc](https://github.com/AntonioVentilii/vici-app/commit/39d8edcb602e058e43ccb6181103d69d18ccf7ad))
* fold functions build+upgrade into deploy.yml (fixes queued-deploy cancellation) ([#556](https://github.com/AntonioVentilii/vici-app/issues/556)) ([331f880](https://github.com/AntonioVentilii/vici-app/commit/331f880a64889d19b97d38f3e69a19e86eff1520))
* **juno:** apply juno.config.ts to production via CI ([#537](https://github.com/AntonioVentilii/vici-app/issues/537)) ([0ac9029](https://github.com/AntonioVentilii/vici-app/commit/0ac9029e67afda64ad6ec90e304178fb807d8b86))
* **release:** adopt release-please for versioning and changelog ([#762](https://github.com/AntonioVentilii/vici-app/issues/762)) ([0af70d5](https://github.com/AntonioVentilii/vici-app/commit/0af70d5bac0b42a8cdf0f78fbf23a3ee4c99929b))
* revert satellite-build CI to the juno-action baseline (hold for cli[#515](https://github.com/AntonioVentilii/vici-app/issues/515) release) ([#549](https://github.com/AntonioVentilii/vici-app/issues/549)) ([45a50bc](https://github.com/AntonioVentilii/vici-app/commit/45a50bcbf55a959501c2a602a53e2d7913232b44))
* serialize satellite mutations into one concurrency group ([#533](https://github.com/AntonioVentilii/vici-app/issues/533)) ([14fa520](https://github.com/AntonioVentilii/vici-app/commit/14fa520504950cc8adfef8c088c3efdda44f4554))
* stop auto-upgrading satellite functions on every push to main ([#547](https://github.com/AntonioVentilii/vici-app/issues/547)) ([c8c7e8a](https://github.com/AntonioVentilii/vici-app/commit/c8c7e8ac82c215c82a8dd8ecf267f1cdcfeba195))
* **upgrade:** also apply functions on v* tags ([#534](https://github.com/AntonioVentilii/vici-app/issues/534)) ([0374399](https://github.com/AntonioVentilii/vici-app/commit/0374399966988daad8d533f6a75015cfb861c9fb))
