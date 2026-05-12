import "../common/common.scss"
import "./slider.scss"
import {
    Dom,
    CommonCaptcha,
    closeTips,
    down,
    initConfig,
    showTips,
    destroyEvent
} from "../common/common.js"

/**
 * 滑动验证码
 */

const TYPE = "SLIDER"
function getTemplate(styleConfig) {
    const i18n = styleConfig && styleConfig.i18n ? styleConfig.i18n : {};
    const sliderTitleSize = i18n.slider_title_size || "16px";
    const sliderTitle = i18n.slider_title || "拖动滑块完成拼图";
    return `
<div id="tianai-captcha" class="tianai-captcha-slider">
    <div class="slider-tip">
        <span id="tianai-captcha-slider-move-track-font" style="font-size: ${sliderTitleSize}">${sliderTitle}</span>
    </div>
    <div class="content">
        <div class="bg-img-div">
            <img id="tianai-captcha-slider-bg-img" src="" alt/>
            <canvas id="tianai-captcha-slider-bg-canvas"></canvas>
            <div id="tianai-captcha-slider-bg-div"></div>
        </div>
        <div class="slider-img-div" id="tianai-captcha-slider-img-div">
            <img id="tianai-captcha-slider-move-img" src="" alt/>
        </div>
        <div class="tianai-captcha-tips" id="tianai-captcha-tips"></div>
    </div>
    <div class="slider-move">
        <div class="slider-move-track">
            <div id="tianai-captcha-slider-move-track-mask"></div>
            <div class="slider-move-shadow"></div>
        </div>
        <div class="slider-move-btn" id="tianai-captcha-slider-move-btn">
        </div>
    </div>

</div>
`
}

class Slider extends CommonCaptcha{
    constructor(boxEl, styleConfig) {
        super();
        this.boxEl = boxEl;
        this.styleConfig = styleConfig;
        this.type = TYPE;
        this.currentCaptchaData = {}
    }
    init(captchaData, endCallback, loadSuccessCallback) {
        // 重载样式
        this.destroy();
        if (!this.boxEl) {
            return this;
        }
        this.boxEl.append(getTemplate(this.styleConfig));
        this.el = this.boxEl.find("#tianai-captcha");
        if (!this.el) {
            return this;
        }
        this.loadStyle();
        // 按钮绑定事件
        const moveBtn = this.el.find("#tianai-captcha-slider-move-btn");
        if (moveBtn) {
            moveBtn.mousedown(down.bind(null,this));
            moveBtn.touchstart(down.bind(null,this));
        }
        // 绑定全局
        // window.currentCaptcha = this;
        // 载入验证码
        this.loadCaptchaForData(this, captchaData);
        this.endCallback = endCallback;
        if (loadSuccessCallback) {
            // 加载成功
            loadSuccessCallback(this);
        }
        return this;
    }
    showTips(msg, type,callback) {
        showTips(this.el, msg,type, callback)
    }
    closeTips(callback) {
        closeTips(this.el, callback)
    }

    destroy () {
        if (!this.boxEl) {
            destroyEvent(this);
            return;
        }
        const existsCaptchaEl = this.boxEl.children("#tianai-captcha");
        if (existsCaptchaEl) {
            existsCaptchaEl.remove();
        }
        destroyEvent(this);
    }
    doMove() {
        if (!this.el || !this.currentCaptchaData) {
            return;
        }
        const moveX = this.currentCaptchaData.moveX || 0;
        const moveBtn = this.el.find("#tianai-captcha-slider-move-btn");
        const sliderImgDiv = this.el.find("#tianai-captcha-slider-img-div");
        const trackMask = this.el.find("#tianai-captcha-slider-move-track-mask");
        if (moveBtn) {
            moveBtn.css("transform", "translate(" + moveX + "px, 0px)")
        }
        if (sliderImgDiv) {
            sliderImgDiv.css("transform", "translate(" + moveX + "px, 0px)")
        }
        if (trackMask) {
            trackMask.css("width", moveX + "px")
        }
    }
    loadStyle () {
        let sliderImg = "";
        let moveTrackMaskBorderColor = "#00f4ab";
        let moveTrackMaskBgColor = "#a9ffe5";
        const styleConfig = this.styleConfig;
        if (styleConfig) {
            sliderImg = styleConfig.btnUrl;
            moveTrackMaskBgColor = styleConfig.moveTrackMaskBgColor;
            moveTrackMaskBorderColor = styleConfig.moveTrackMaskBorderColor;
        }
        if (!this.el) {
            return;
        }
        const moveBtn = this.el.find(".slider-move .slider-move-btn");
        const trackMask = this.el.find("#tianai-captcha-slider-move-track-mask");
        if (moveBtn) {
            moveBtn.css("background-image", "url(" + sliderImg + ")");
        }
        // this.el.find("#tianai-captcha-slider-move-track-font").text(title);
        if (trackMask) {
            trackMask.css("border-color", moveTrackMaskBorderColor);
            trackMask.css("background-color", moveTrackMaskBgColor);
        }
    }
    loadCaptchaForData (that, data) {
        if (!that || !that.el || !data || !data.data) {
            return;
        }
        const bgImg = that.el.find("#tianai-captcha-slider-bg-img");
        const sliderImg = that.el.find("#tianai-captcha-slider-move-img");
        if (!bgImg || !sliderImg) {
            return;
        }
        bgImg.attr("src", data.data.backgroundImage || "");
        sliderImg.attr("src", data.data.templateImage || "");
        bgImg.on("load",() => {
            if (!that || !that.el) {
                return;
            }
            that.currentCaptchaData = initConfig(bgImg.width(), bgImg.height(), sliderImg.width(), sliderImg.height(), 300 - 63 + 5);
            that.currentCaptchaData.currentCaptchaId = data.data.id;
        });
    }
}

export default Slider;
