import "./captcha.scss"
import Slider from "./slider/slider"
import Rotate from "./rotate/rotate";
import Concat from "./concat/concat";
import Disable from "./disable/disable";
import WordImageClick from "./word_image_click/word_image_click";
import {CaptchaConfig, wrapConfig, wrapStyle} from "./config/config";
import {clearAllPreventDefault} from "./common/common";
const template =
    `
    <div id="tianai-captcha-parent">
        <div id="tianai-captcha-bg-img"></div>
        <div id="tianai-captcha-box">
            <div id="tianai-captcha-loading" class="loading"></div>
        </div>
        <!-- 底部 -->
        <div class="slider-bottom">
            <img class="logo" id="tianai-captcha-logo" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAMAAAAM7l6QAAAAMFBMVEVHcEz3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkX3tkVmTmjZAAAAD3RSTlMASbTm8wh12hOGoCNiyTV98jvOAAABB0lEQVR42nVT0aIFEQiMorD0/397Lc5a7J0n1UylgIniLRKyDcbBDudZH2DYCAabn3PmTrjeUX+7rJGWx0SqVpzReAfTtKU5fgVCNfxWjB69USUDGwoOiauHpZEpSr0tCx8ILb3Dm3WgBbAlifAJk6+Ww6wqEUmpmIorQVZ1JtqKnDMjkb7AgIpO/wMCaQbuBuEtsBUxhuD9daUaZnApiQB8NAKotMwirGGr6mbXpPnHLHDmy6oy3FgP+1j8IBdVklFc01xUJwv3NR0rIeXV5zpzdlruiijzNq/ufOeKWzZLP3160u5P8RjT1M+HHFtx+PwGyOZqT/D8ROOfjOInTLBIHjy/hvwHxkwPu5cCE1QAAAAASUVORK5CYII=" id="tianai-captcha-logo"></img>
            <div class="close-btn" id="tianai-captcha-slider-close-btn"></div>
            <div class="refresh-btn" id="tianai-captcha-slider-refresh-btn"></div>
        </div>
    </div>
    `;
function createCaptchaByType(type, tac) {
    if (!tac || !tac.config || !tac.config.domBindEl) {
        return null;
    }
    const box = tac.config.domBindEl.find("#tianai-captcha-box");
    if (!box) {
        return null;
    }
    const styleConfig = tac.style || {};
    switch (type) {
        case "SLIDER":
            return new Slider(box, styleConfig);
        case "ROTATE":
            return new Rotate(box, styleConfig);
        case "CONCAT":
            return new Concat(box, styleConfig);
        case "WORD_IMAGE_CLICK":
            return new WordImageClick(box, styleConfig);
        case "DISABLED":
            return new Disable(box, styleConfig);
        default:
            return null;
    }
}
class TianAiCaptcha {
    constructor(config, style) {
        this.config = wrapConfig(config);
        if (this.config.btnRefreshFun) {
            this.btnRefreshFun = this.config.btnRefreshFun;
        }
        if (this.config.btnCloseFun) {
            this.btnCloseFun = this.config.btnCloseFun;
        }
        this.style = wrapStyle(style);
    }

    init() {
        this.destroyWindow();
        if (!this.config || !this.config.domBindEl) {
            return this;
        }
        this.config.domBindEl.append(template);
        this.domTemplate = this.config.domBindEl.find("#tianai-captcha-parent");
        clearAllPreventDefault(this.domTemplate);
        this.loadStyle();
        // 绑定按钮事件
        const refreshBtn = this.config.domBindEl.find("#tianai-captcha-slider-refresh-btn");
        const closeBtn = this.config.domBindEl.find("#tianai-captcha-slider-close-btn");
        if (refreshBtn) {
            refreshBtn.click((el) => {
                this.btnRefreshFun(el, this);
            });
        }
        if (closeBtn) {
            closeBtn.click((el) => {
                this.btnCloseFun(el, this);
            });
        }
        // 加载验证码
        this.reloadCaptcha();
        return this;
    }

    btnRefreshFun(el, tac) {
        tac.reloadCaptcha();
    }
    btnCloseFun(el, tac) {
        tac.destroyWindow();
    }
    reloadCaptcha() {
        this.showLoading();
        this.destroyCaptcha(() => {
            this.createCaptcha();
        })
    }
    showLoading() {
        const loadingEl = this.config?.domBindEl?.find("#tianai-captcha-loading");
        if (loadingEl) {
            loadingEl.css("display", "block");
        }
    }

    closeLoading() {
        const loadingEl = this.config?.domBindEl?.find("#tianai-captcha-loading");
        if (loadingEl) {
            loadingEl.css("display", "none");
        }
    }

    loadStyle() {
        // 设置样式
        const bgUrl = this.style?.bgUrl;
        const logoUrl = this.style?.logoUrl;
        if (bgUrl) {
            // 背景图片
            const bgEl = this.config.domBindEl.find("#tianai-captcha-bg-img");
            if (bgEl) {
                bgEl.css("background-image", "url(" + bgUrl + ")");
            }
        }
        if (logoUrl && logoUrl !== "") {
            // logo
            const logoEl = this.config.domBindEl.find("#tianai-captcha-logo");
            if (logoEl) {
                logoEl.attr("src", logoUrl);
            }
        } else if (logoUrl === null){
            // 删除logo
            const logoEl = this.config.domBindEl.find("#tianai-captcha-logo");
            if (logoEl) {
                logoEl.css("display", "none");
            }
        }
    }

    destroyWindow() {
        if (this.C) {
            this.C.destroy();
            this.C = undefined;
        }
        if (this.domTemplate) {
            this.domTemplate.remove();
        }
    }

    openCaptcha() {
        setTimeout(() => {
            if (this.C && this.C.el) {
                this.C.el.css("transform", "translateX(0)")
            }
        }, 10)
    }

    createCaptcha() {
        if (!this.config || !this.config.requestCaptchaData) {
            this.closeLoading();
            return;
        }
        this.config.requestCaptchaData().then(data => {
            this.closeLoading();
            if (!data || !data.code) {
                return;
            }
            let captchaType = data.code === 200 ? data.data?.type : "DISABLED";
            const captcha = createCaptchaByType(captchaType, this);
            if (captcha == null) {
                return;
            }
            captcha.init(data, (d, c) => {
                // 验证
                const currentCaptchaData = c && c.currentCaptchaData;
                if (!currentCaptchaData || !currentCaptchaData.startTime || !currentCaptchaData.stopTime) {
                    return;
                }
                const validData = {
                    bgImageWidth: currentCaptchaData.bgImageWidth,
                    bgImageHeight: currentCaptchaData.bgImageHeight,
                    templateImageWidth: currentCaptchaData.templateImageWidth,
                    templateImageHeight: currentCaptchaData.templateImageHeight,
                    startTime: currentCaptchaData.startTime.getTime(),
                    stopTime: currentCaptchaData.stopTime.getTime(),
                    trackList: currentCaptchaData.trackList || [],
                };
                if (c.type === 'ROTATE_DEGREE' || c.type === 'ROTATE') {
                    validData.bgImageWidth = currentCaptchaData.end;
                }
                if (currentCaptchaData.data) {
                    validData.data = currentCaptchaData.data;
                }
                // 清空
                const id = currentCaptchaData.currentCaptchaId;
                c.currentCaptchaData = undefined;
                // 调用验证接口
                if (this.config.validCaptcha) {
                    this.config.validCaptcha(id, validData, c, this)
                }
            })
            this.C = captcha;
            this.openCaptcha()
        }).catch(() => {
            this.closeLoading();
        });
    }

    destroyCaptcha(callback) {
        if (this.C && this.C.el) {
            this.C.el.css("transform", "translateX(300px)")
            setTimeout(() => {
                if (this.C) {
                    this.C.destroy();
                }
                if (callback) {
                    callback();
                }
            }, 500)
        } else {
            if (callback) {
                callback();
            }
        }
    }


}

export {TianAiCaptcha, CaptchaConfig}
