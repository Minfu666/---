// 获取DOM元素
const stopwatchMode = document.getElementById('stopwatchMode');
const timerMode = document.getElementById('timerMode');
const stopwatch = document.getElementById('stopwatch');
const timer = document.getElementById('timer');

// 秒表元素
const stopwatchDisplay = document.getElementById('stopwatchDisplay');
const startStopwatch = document.getElementById('startStopwatch');
const pauseStopwatch = document.getElementById('pauseStopwatch');
const lapStopwatch = document.getElementById('lapStopwatch');
const resetStopwatch = document.getElementById('resetStopwatch');
const stopwatchLaps = document.getElementById('stopwatchLaps');

// 倒计时元素
const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const timerDisplay = document.getElementById('timerDisplay');
const startTimer = document.getElementById('startTimer');
const pauseTimer = document.getElementById('pauseTimer');
const resetTimer = document.getElementById('resetTimer');
const progressFill = document.getElementById('progressFill');

// 音效控制元素
const soundToggle = document.getElementById('soundToggle');
const volumeSlider = document.getElementById('volumeSlider');
const volumeValue = document.getElementById('volumeValue');

// ==================== 内置音频管理器 (来自 sounds.js) ====================
class AudioManager {
    constructor() {
        this.volume = 0.8;
        this.enabled = true;

        this.sounds = {
            timerComplete: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiS2Oy9diMFl2+y'),
            warning: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiS2Oy9diMFl2+y'),
            lapSound: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiS2Oy9diMFl2+y'),
            startSound: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiS2Oy9diMFl2+y'),
            pauseSound: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiS2Oy9diMFl2+y')
        };

        Object.values(this.sounds).forEach(audio => {
            audio.volume = this.volume;
            audio.preload = 'auto';
        });
    }

    play(soundName, options = {}) {
        if (!this.enabled) return;
        const sound = this.sounds[soundName];
        if (!sound) return;
        sound.volume = options.volume !== undefined ? options.volume : this.volume;
        sound.currentTime = 0;
        sound.play().catch(error => console.error('音效播放失败:', error));
    }

    playRepeated(soundName, interval = 1000, count = 3) {
        if (!this.enabled) return;
        let timesPlayed = 0;
        const playSound = () => {
            if (timesPlayed < count) {
                this.play(soundName, { volume: this.volume * 0.5 });
                timesPlayed++;
                setTimeout(playSound, interval);
            }
        };
        playSound();
    }

    playMultiple(soundName, times = 3, delay = 500) {
        if (!this.enabled) return;
        let count = 0;
        const playNext = () => {
            if (count < times) {
                this.play(soundName, { volume: this.volume });
                count++;
                setTimeout(playNext, delay);
            }
        };
        playNext();
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        Object.values(this.sounds).forEach(audio => audio.volume = this.volume);
    }

    getVolume() { return this.volume; }
    toggle() { this.enabled = !this.enabled; return this.enabled; }
    setEnabled(enabled) { this.enabled = enabled; }
    isEnabled() { return this.enabled; }
}

const audioManager = new AudioManager();

function createBeep(frequency = 800, duration = 200) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (error) {
        console.warn('Web Audio API not supported:', error);
    }
}

function createWarningBeeps(count = 3, startFreq = 400, endFreq = 800) {
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const frequency = startFreq + (endFreq - startFreq) * (i / count);
            createBeep(frequency, 150);
        }, i * 200);
    }
}

// ==================== Worker 脚本源码 (来自 timer-worker.js) ====================
const timerWorkerCode = `
// Web Worker for accurate timing
let timerInterval = null;
let stopwatchStartTime = 0;
let stopwatchElapsedTime = 0;
let stopwatchRunning = false;
let timerTime = 0;
let timerRunning = false;

// 番茄钟变量
let pomodoroInterval = null;
let pomodoroTime = 0;
let pomodoroTotalTime = 0;
let pomodoroRunning = false;

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    const hours = Math.floor(minutes / 60);
    const displayMinutes = minutes % 60;
    if (hours > 0) {
        return pad(hours) + ':' + pad(displayMinutes) + ':' + pad(seconds) + '.' + pad(centiseconds);
    }
    return pad(displayMinutes) + ':' + pad(seconds) + '.' + pad(centiseconds);
}

function formatTimerTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return pad(hours) + ':' + pad(minutes) + ':' + pad(secs);
}

function formatPomodoroTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return pad(minutes) + ':' + pad(secs);
}

function pad(number) {
    return number < 10 ? '0' + number : number;
}

function updatePomodoro() {
    if (pomodoroRunning) {
        if (pomodoroTime > 0) {
            pomodoroTime--;
            self.postMessage({
                type: 'POMODORO_TIME',
                time: formatPomodoroTime(pomodoroTime),
                remaining: pomodoroTime,
                total: pomodoroTotalTime
            });
            if (pomodoroTime <= 10 && pomodoroTime > 0) {
                self.postMessage({ type: 'POMODORO_WARNING', remaining: pomodoroTime });
            }
            pomodoroInterval = setTimeout(updatePomodoro, 1000);
        } else {
            pomodoroRunning = false;
            self.postMessage({ type: 'POMODORO_COMPLETE' });
        }
    }
}

function updateTimer() {
    if (timerRunning) {
        if (timerTime > 0) {
            timerTime--;
            self.postMessage({ type: 'TIMER_TIME', time: formatTimerTime(timerTime), remaining: timerTime });
            timerInterval = setTimeout(updateTimer, 1000);
        } else {
            timerRunning = false;
            self.postMessage({ type: 'TIMER_COMPLETE' });
        }
    }
}

function requestStopwatchUpdate() {
    if (stopwatchRunning) {
        stopwatchElapsedTime = Date.now() - stopwatchStartTime;
        self.postMessage({ type: 'STOPWATCH_TIME', time: formatTime(stopwatchElapsedTime) });
        requestAnimationFrame(requestStopwatchUpdate);
    }
}

self.onmessage = function(e) {
    const { command, data } = e.data;
    switch (command) {
        case 'START_STOPWATCH':
            if (!stopwatchRunning) {
                stopwatchStartTime = Date.now() - (data.elapsedTime || 0);
                stopwatchRunning = true;
                requestStopwatchUpdate();
            }
            break;
        case 'PAUSE_STOPWATCH':
            if (stopwatchRunning) {
                stopwatchRunning = false;
                self.postMessage({ type: 'STOPWATCH_TIME', time: formatTime(stopwatchElapsedTime) });
            }
            break;
        case 'RESET_STOPWATCH':
            stopwatchRunning = false;
            stopwatchElapsedTime = 0;
            self.postMessage({ type: 'STOPWATCH_TIME', time: '00:00:00.00' });
            break;
        case 'START_TIMER':
            if (!timerRunning && data.time > 0) {
                timerTime = data.time;
                timerRunning = true;
                updateTimer();
            }
            break;
        case 'PAUSE_TIMER':
            if (timerRunning) {
                timerRunning = false;
                if (timerInterval) { clearTimeout(timerInterval); timerInterval = null; }
            }
            break;
        case 'RESET_TIMER':
            timerRunning = false;
            timerTime = data.time || 0;
            if (timerInterval) { clearTimeout(timerInterval); timerInterval = null; }
            self.postMessage({ type: 'TIMER_TIME', time: formatTimerTime(timerTime), remaining: timerTime });
            break;
        case 'SET_TIMER_TIME':
            if (!timerRunning) { timerTime = data.time; }
            break;
        case 'START_POMODORO':
            if (!pomodoroRunning && data.time > 0) {
                pomodoroTime = data.time;
                pomodoroTotalTime = data.time;
                pomodoroRunning = true;
                updatePomodoro();
            }
            break;
        case 'PAUSE_POMODORO':
            if (pomodoroRunning) {
                pomodoroRunning = false;
                if (pomodoroInterval) { clearTimeout(pomodoroInterval); pomodoroInterval = null; }
            }
            break;
        case 'RESET_POMODORO':
            pomodoroRunning = false;
            pomodoroTime = data.time || 0;
            pomodoroTotalTime = pomodoroTime;
            if (pomodoroInterval) { clearTimeout(pomodoroInterval); pomodoroInterval = null; }
            self.postMessage({ type: 'POMODORO_TIME', time: formatPomodoroTime(pomodoroTime), remaining: pomodoroTime, total: pomodoroTotalTime });
            break;
        case 'SET_POMODORO_TIME':
            if (!pomodoroRunning) { pomodoroTime = data.time; pomodoroTotalTime = data.time; }
            break;
    }
};
`;

function createWorkerFromSource(source) {
    const blob = new Blob([source], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    return new Worker(url);
}

// 计时器变量
let stopwatchElapsedTime = 0;
let stopwatchRunning = false;
let lapCount = 0;
let lastLapTime = 0;

let timerTime = 0;
let timerTotalTime = 0;
let timerRunning = false;

// Web Worker
let timerWorker = null;

// 初始化 Web Worker
function initWorker() {
    // 使用内嵌的 worker 源码通过 Blob 创建 Worker（不再依赖外部文件）
    timerWorker = createWorkerFromSource(timerWorkerCode);

    timerWorker.onmessage = function(e) {
        const { type, time, remaining, total } = e.data;

        switch (type) {
            case 'STOPWATCH_TIME':
                stopwatchDisplay.textContent = time;
                break;

            case 'TIMER_TIME':
                timerDisplay.textContent = time;
                // 更新进度条
                if (timerTotalTime > 0) {
                    const progress = ((timerTotalTime - remaining) / timerTotalTime) * 100;
                    progressFill.style.width = progress + '%';
                }
                // 最后10秒添加脉冲动画和警告音
                if (remaining <= 10 && remaining > 0 && timerRunning) {
                    timerDisplay.classList.add('pulse');

                    // 每秒播放警告音（使用Web Audio API生成的提示音）
                    if (remaining <= 10 && Math.floor(remaining) !== Math.floor(remaining + 0.016)) {
                        // 只有在整数秒时播放警告音
                        if (audioManager.isEnabled()) {
                            // 频率随时间递增，增加紧迫感
                            const frequency = 600 + (10 - remaining) * 50;
                            createBeep(frequency, 100);
                        }
                    }
                }
                break;

            case 'TIMER_COMPLETE':
                timerRunning = false;
                timerDisplay.classList.remove('pulse');
                startTimer.disabled = false;
                pauseTimer.disabled = true;

                // 播放完成提示音（多次播放，更明显）
                if (audioManager.isEnabled()) {
                    // 播放三声响亮的提示音
                    audioManager.playMultiple('timerComplete', 3, 400);
                    // 同时使用Web Audio API生成更响亮的提示音
                    createWarningBeeps(3, 800, 1200);
                }

                // 添加完成动画
                timerDisplay.classList.add('timer-complete');

                // 显示完成消息
                timerDisplay.textContent = '时间到！';
                setTimeout(() => {
                    timerDisplay.textContent = '00:00:00';
                    timerDisplay.classList.remove('timer-complete');
                }, 3000);
                break;

            // 番茄钟消息处理
            case 'POMODORO_TIME':
                pomodoroTime = remaining;
                pomodoroTotalTime = total;
                pomodoroDisplay.textContent = time;
                updatePomodoroDisplay();
                break;

            case 'POMODORO_WARNING':
                // 最后10秒添加紧急效果
                pomodoroDisplay.classList.add('countdown-urgent');

                // 每秒播放警告音
                if (audioManager.isEnabled()) {
                    const frequency = 800 + (10 - remaining) * 100;
                    createBeep(frequency, 150);
                }
                break;

            case 'POMODORO_COMPLETE':
                completePomodoro();
                break;
        }
    };
}

// 格式化时间函数
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    const hours = Math.floor(minutes / 60);
    const displayMinutes = minutes % 60;

    if (hours > 0) {
        return `${pad(hours)}:${pad(displayMinutes)}:${pad(seconds)}.${pad(centiseconds)}`;
    }
    return `${pad(displayMinutes)}:${pad(seconds)}.${pad(centiseconds)}`;
}

function formatTimerTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
}

function pad(number) {
    return number < 10 ? '0' + number : number;
}

// 秒表功能
function startStopwatchFn() {
    if (!stopwatchRunning && timerWorker) {
        stopwatchRunning = true;
        timerWorker.postMessage({
            command: 'START_STOPWATCH',
            data: { elapsedTime: stopwatchElapsedTime }
        });
        startStopwatch.disabled = true;
        pauseStopwatch.disabled = false;
        lapStopwatch.disabled = false;

        // 播放开始音效
        if (audioManager.isEnabled()) {
            audioManager.play('startSound');
        }
    }
}

function pauseStopwatchFn() {
    if (stopwatchRunning && timerWorker) {
        stopwatchRunning = false;

        // 临时替换消息处理器来获取最终时间
        const originalHandler = timerWorker.onmessage;
        timerWorker.onmessage = function(e) {
            if (e.data.type === 'STOPWATCH_TIME') {
                // 保存当前时间
                const timeStr = e.data.time;
                const parts = timeStr.split(':');
                if (parts.length === 3) {
                    const h = parseInt(parts[0]) * 3600000;
                    const m = parseInt(parts[1]) * 60000;
                    const s = parseFloat(parts[2]) * 1000;
                    stopwatchElapsedTime = h + m + s;
                } else {
                    const m = parseInt(parts[0]) * 60000;
                    const s = parseFloat(parts[1]) * 1000;
                    stopwatchElapsedTime = m + s;
                }
            }
            // 恢复原始处理器
            timerWorker.onmessage = originalHandler;
        };

        timerWorker.postMessage({
            command: 'PAUSE_STOPWATCH'
        });

        startStopwatch.disabled = false;
        pauseStopwatch.disabled = true;
        lapStopwatch.disabled = true;

        // 播放暂停音效
        if (audioManager.isEnabled()) {
            audioManager.play('pauseSound');
        }
    }
}

function resetStopwatchFn() {
    if (timerWorker) {
        timerWorker.postMessage({
            command: 'RESET_STOPWATCH'
        });
    }
    stopwatchRunning = false;
    stopwatchElapsedTime = 0;
    lapCount = 0;
    lastLapTime = 0;
    stopwatchLaps.innerHTML = '';
    startStopwatch.disabled = false;
    pauseStopwatch.disabled = true;
    lapStopwatch.disabled = true;
}

function lapStopwatchFn() {
    if (stopwatchRunning) {
        lapCount++;
        const lapTime = stopwatchElapsedTime;
        const lapDiff = lapTime - lastLapTime;

        const lapItem = document.createElement('div');
        lapItem.className = 'lap-item';
        lapItem.innerHTML = `
            <span class="lap-number">计次 ${lapCount}</span>
            <span class="lap-time">${formatTime(lapTime)}</span>
            <span class="lap-diff">+${formatTime(lapDiff)}</span>
        `;

        stopwatchLaps.insertBefore(lapItem, stopwatchLaps.firstChild);
        lastLapTime = lapTime;

        // 播放计次音效
        if (audioManager.isEnabled()) {
            audioManager.play('lapSound');
        }
    }
}

// 倒计时功能
function updateTimerInput() {
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;
    const seconds = parseInt(secondsInput.value) || 0;

    if (!timerRunning) {
        timerTime = hours * 3600 + minutes * 60 + seconds;
        timerTotalTime = timerTime;
        timerDisplay.textContent = formatTimerTime(timerTime);

        // 更新 worker 中的时间
        if (timerWorker) {
            timerWorker.postMessage({
                command: 'SET_TIMER_TIME',
                data: { time: timerTime }
            });
        }
    }
}

function startTimerFn() {
    if (!timerRunning && timerTime > 0 && timerWorker) {
        timerRunning = true;
        timerTotalTime = timerTime;
        timerWorker.postMessage({
            command: 'START_TIMER',
            data: { time: timerTime }
        });
        startTimer.disabled = true;
        pauseTimer.disabled = false;
        hoursInput.disabled = true;
        minutesInput.disabled = true;
        secondsInput.disabled = true;

        // 播放开始音效
        if (audioManager.isEnabled()) {
            audioManager.play('startSound');
        }
    }
}

function pauseTimerFn() {
    if (timerRunning && timerWorker) {
        timerRunning = false;
        timerWorker.postMessage({
            command: 'PAUSE_TIMER'
        });
        startTimer.disabled = false;
        pauseTimer.disabled = true;
        hoursInput.disabled = false;
        minutesInput.disabled = false;
        secondsInput.disabled = false;
        timerDisplay.classList.remove('pulse');

        // 播放暂停音效
        if (audioManager.isEnabled()) {
            audioManager.play('pauseSound');
        }
    }
}

function resetTimerFn() {
    if (timerWorker) {
        timerWorker.postMessage({
            command: 'RESET_TIMER',
            data: { time: timerTime }
        });
    }
    timerRunning = false;
    timerDisplay.classList.remove('pulse');

    // 重置到输入框的值
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;
    const seconds = parseInt(secondsInput.value) || 0;
    timerTime = hours * 3600 + minutes * 60 + seconds;
    timerTotalTime = timerTime;
    timerDisplay.textContent = formatTimerTime(timerTime);

    // 重置UI状态
    startTimer.disabled = false;
    pauseTimer.disabled = true;
    hoursInput.disabled = false;
    minutesInput.disabled = false;
    secondsInput.disabled = false;
    progressFill.style.width = '0%';
}

// 事件监听器
startStopwatch.addEventListener('click', startStopwatchFn);
pauseStopwatch.addEventListener('click', pauseStopwatchFn);
lapStopwatch.addEventListener('click', lapStopwatchFn);
resetStopwatch.addEventListener('click', resetStopwatchFn);

startTimer.addEventListener('click', startTimerFn);
pauseTimer.addEventListener('click', pauseTimerFn);
resetTimer.addEventListener('click', resetTimerFn);

// 输入框事件
hoursInput.addEventListener('input', updateTimerInput);
minutesInput.addEventListener('input', updateTimerInput);
secondsInput.addEventListener('input', updateTimerInput);

// 限制输入范围
hoursInput.addEventListener('change', () => {
    if (hoursInput.value > 23) hoursInput.value = 23;
    if (hoursInput.value < 0) hoursInput.value = 0;
    updateTimerInput();
});

minutesInput.addEventListener('change', () => {
    if (minutesInput.value > 59) minutesInput.value = 59;
    if (minutesInput.value < 0) minutesInput.value = 0;
    updateTimerInput();
});

secondsInput.addEventListener('change', () => {
    if (secondsInput.value > 59) secondsInput.value = 59;
    if (secondsInput.value < 0) secondsInput.value = 0;
    updateTimerInput();
});

// 音效控制事件监听器
soundToggle.addEventListener('change', (e) => {
    audioManager.setEnabled(e.target.checked);
    const soundIcon = e.target.nextElementSibling;
    soundIcon.textContent = e.target.checked ? '🔊 音效' : '🔇 音效';
});

volumeSlider.addEventListener('input', (e) => {
    const volume = e.target.value / 100;
    audioManager.setVolume(volume);
    volumeValue.textContent = e.target.value + '%';
});

// 初始化
initWorker();
updateTimerInput();
pauseStopwatch.disabled = true;
lapStopwatch.disabled = true;
pauseTimer.disabled = true;

// 设置初始音量
audioManager.setVolume(0.8);

// ==================== 番茄钟功能 ====================

// 番茄钟DOM元素
const pomodoroMode = document.getElementById('pomodoroMode');
const pomodoro = document.getElementById('pomodoro');
const taskNameInput = document.getElementById('taskName');
const pomodoroDisplay = document.getElementById('pomodoroDisplay');
const pomodoroStatus = document.getElementById('pomodoroStatus');
const sessionCount = document.getElementById('sessionCount');
const pomodoroProgressRing = document.getElementById('pomodoroProgressRing');
const remainingPercent = document.getElementById('remainingPercent');
const pomodoroRecords = document.getElementById('pomodoroRecords');
const clearRecordsBtn = document.getElementById('clearRecords');

// 番茄钟控制按钮
const startPomodoro = document.getElementById('startPomodoro');
const pausePomodoro = document.getElementById('pausePomodoro');
const resetPomodoro = document.getElementById('resetPomodoro');

// 时间预设按钮
const presetBtns = document.querySelectorAll('.preset-btn');
const customMinutesInput = document.getElementById('customMinutes');

// 番茄钟变量
let pomodoroTime = 25 * 60; // 默认25分钟
let pomodoroTotalTime = 25 * 60;
let pomodoroRunning = false;
let pomodoroSessionCount = 0;
let currentTaskName = '';

// 番茄钟圆形进度条配置
const circumference = 2 * Math.PI * 90; // 2πr，r=90

// 初始化番茄钟
function initPomodoro() {
    // 从localStorage加载会话计数
    pomodoroSessionCount = parseInt(localStorage.getItem('pomodoroSessionCount') || '0');
    sessionCount.textContent = pomodoroSessionCount;

    // 加载任务记录
    loadPomodoroRecords();

    // 设置进度环
    pomodoroProgressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    pomodoroProgressRing.style.strokeDashoffset = circumference;

    // 更新显示
    updatePomodoroDisplay();
}

// 格式化番茄钟时间显示
function formatPomodoroTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${pad(minutes)}:${pad(secs)}`;
}

// 更新番茄钟显示
function updatePomodoroDisplay() {
    if (!pomodoroRunning) {
        pomodoroDisplay.textContent = formatPomodoroTime(pomodoroTime);
    }

    // 更新进度环
    const progress = ((pomodoroTotalTime - pomodoroTime) / pomodoroTotalTime);
    const offset = circumference - (progress * circumference);
    pomodoroProgressRing.style.strokeDashoffset = offset;

    // 更新剩余百分比
    const percentRemaining = Math.round(((pomodoroTotalTime - pomodoroTime) / pomodoroTotalTime) * 100);
    remainingPercent.textContent = `${percentRemaining}%`;
}

// 创建爆炸特效
function createExplosionEffect() {
    // 屏幕闪烁
    const screenFlash = document.createElement('div');
    screenFlash.className = 'screen-flash';
    document.body.appendChild(screenFlash);

    // 炸弹爆炸效果
    const bombExplosion = document.createElement('div');
    bombExplosion.className = 'bomb-explosion';
    document.body.appendChild(bombExplosion);

    // 爆炸粒子效果
    const explosionContainer = document.createElement('div');
    explosionContainer.className = 'explosion-effect';
    document.body.appendChild(explosionContainer);

    // 创建多个爆炸粒子
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'explosion-particle';

            // 随机位置和方向
            const angle = (Math.PI * 2 * i) / 50;
            const velocity = 300 + Math.random() * 500;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity;

            particle.style.setProperty('--tx', `${tx}px`);
            particle.style.setProperty('--ty', `${ty}px`);

            // 随机大小
            const size = 10 + Math.random() * 30;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;

            // 屏幕中心位置
            particle.style.left = '50%';
            particle.style.top = '50%';
            particle.style.marginLeft = `-${size/2}px`;
            particle.style.marginTop = `-${size/2}px`;

            explosionContainer.appendChild(particle);
        }, i * 10);
    }

    // 震动效果
    document.querySelector('.container').classList.add('shake-effect');

    // 清理特效元素
    setTimeout(() => {
        document.body.removeChild(screenFlash);
        document.body.removeChild(bombExplosion);
        document.body.removeChild(explosionContainer);
        document.querySelector('.container').classList.remove('shake-effect');
    }, 2000);
}

// 开始番茄钟
function startPomodoroFn() {
    if (!pomodoroRunning && pomodoroTime > 0 && timerWorker) {
        currentTaskName = taskNameInput.value.trim() || '未命名任务';
        pomodoroRunning = true;
        pomodoroTotalTime = pomodoroTime;

        startPomodoro.disabled = true;
        pausePomodoro.disabled = false;
        taskNameInput.disabled = true;
        customMinutesInput.disabled = true;
        presetBtns.forEach(btn => btn.disabled = true);

        pomodoroStatus.textContent = '专注工作中...';

        // 播放开始音效
        if (audioManager.isEnabled()) {
            audioManager.play('startSound');
        }

        // 使用Web Worker启动倒计时
        timerWorker.postMessage({
            command: 'START_POMODORO',
            data: { time: pomodoroTime }
        });
    }
}

// 暂停番茄钟
function pausePomodoroFn() {
    if (pomodoroRunning && timerWorker) {
        pomodoroRunning = false;

        // 通知Web Worker暂停
        timerWorker.postMessage({
            command: 'PAUSE_POMODORO'
        });

        startPomodoro.disabled = false;
        pausePomodoro.disabled = true;
        taskNameInput.disabled = false;
        customMinutesInput.disabled = false;
        presetBtns.forEach(btn => btn.disabled = false);

        pomodoroStatus.textContent = '已暂停';
        pomodoroDisplay.classList.remove('countdown-urgent');

        // 播放暂停音效
        if (audioManager.isEnabled()) {
            audioManager.play('pauseSound');
        }
    }
}

// 重置番茄钟
function resetPomodoroFn() {
    pomodoroRunning = false;

    // 重置到设置的时间
    const minutes = parseInt(customMinutesInput.value) || 25;
    pomodoroTime = minutes * 60;
    pomodoroTotalTime = pomodoroTime;

    // 通知Web Worker重置
    if (timerWorker) {
        timerWorker.postMessage({
            command: 'RESET_POMODORO',
            data: { time: pomodoroTime }
        });
    }

    updatePomodoroDisplay();

    startPomodoro.disabled = false;
    pausePomodoro.disabled = true;
    taskNameInput.disabled = false;
    customMinutesInput.disabled = false;
    presetBtns.forEach(btn => btn.disabled = false);

    pomodoroStatus.textContent = '准备开始';
    pomodoroDisplay.classList.remove('countdown-urgent');
}

// 完成番茄钟
function completePomodoro() {
    pomodoroRunning = false;

    // 增加会话计数
    pomodoroSessionCount++;
    sessionCount.textContent = pomodoroSessionCount;
    localStorage.setItem('pomodoroSessionCount', pomodoroSessionCount.toString());

    // 保存任务记录
    saveTaskRecord(currentTaskName, pomodoroTotalTime);

    // 播放完成音效和爆炸特效
    if (audioManager.isEnabled()) {
        audioManager.playMultiple('timerComplete', 5, 300);
        createWarningBeeps(5, 800, 1500);
    }

    // 触发爆炸特效
    createExplosionEffect();

    pomodoroStatus.textContent = '🎉 任务完成！';
    pomodoroDisplay.textContent = '🎊 完成！';
    pomodoroDisplay.classList.remove('countdown-urgent');

    // 重置按钮状态
    startPomodoro.disabled = false;
    pausePomodoro.disabled = true;
    taskNameInput.disabled = false;
    customMinutesInput.disabled = false;
    presetBtns.forEach(btn => btn.disabled = false);

    // 3秒后重置显示
    setTimeout(() => {
        resetPomodoroFn();
    }, 3000);
}

// 保存任务记录
function saveTaskRecord(taskName, duration) {
    const records = JSON.parse(localStorage.getItem('pomodoroRecords') || '[]');

    const record = {
        id: Date.now(),
        taskName: taskName,
        duration: duration, // 秒
        completedAt: new Date().toISOString(),
        date: new Date().toLocaleDateString('zh-CN')
    };

    records.unshift(record);

    // 只保留今天的记录
    const today = new Date().toLocaleDateString('zh-CN');
    const todayRecords = records.filter(r => r.date === today);

    // 最多保留30条记录
    if (todayRecords.length > 30) {
        todayRecords.splice(30);
    }

    localStorage.setItem('pomodoroRecords', JSON.stringify(todayRecords));
    loadPomodoroRecords();
}

// 加载任务记录
function loadPomodoroRecords() {
    const records = JSON.parse(localStorage.getItem('pomodoroRecords') || '[]');

    if (records.length === 0) {
        pomodoroRecords.innerHTML = '<div class="no-records">暂无任务记录</div>';
        return;
    }

    const recordsHTML = records.map(record => `
        <div class="record-item">
            <div class="record-task">${record.taskName}</div>
            <div class="record-time">完成时间: ${new Date(record.completedAt).toLocaleTimeString('zh-CN')}</div>
            <div class="record-duration">专注时长: ${Math.floor(record.duration / 60)} 分钟</div>
        </div>
    `).join('');

    pomodoroRecords.innerHTML = recordsHTML;
}

// 清空记录
function clearRecords() {
    if (confirm('确定要清空所有任务记录吗？')) {
        localStorage.removeItem('pomodoroRecords');
        loadPomodoroRecords();
    }
}

// 时间预设按钮事件
presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const minutes = parseInt(btn.dataset.minutes);
        customMinutesInput.value = minutes;

        if (!pomodoroRunning) {
            pomodoroTime = minutes * 60;
            pomodoroTotalTime = pomodoroTime;

            // 通知Web Worker更新时间
            if (timerWorker) {
                timerWorker.postMessage({
                    command: 'SET_POMODORO_TIME',
                    data: { time: pomodoroTime }
                });
            }

            updatePomodoroDisplay();
        }
    });
});

// 自定义时间输入事件
customMinutesInput.addEventListener('input', () => {
    const minutes = Math.max(1, Math.min(60, parseInt(customMinutesInput.value) || 25));
    customMinutesInput.value = minutes;

    // 移除所有预设按钮的激活状态
    presetBtns.forEach(btn => btn.classList.remove('active'));

    if (!pomodoroRunning) {
        pomodoroTime = minutes * 60;
        pomodoroTotalTime = pomodoroTime;

        // 通知Web Worker更新时间
        if (timerWorker) {
            timerWorker.postMessage({
                command: 'SET_POMODORO_TIME',
                data: { time: pomodoroTime }
            });
        }

        updatePomodoroDisplay();
    }
});

// 番茄钟控制按钮事件监听器
startPomodoro.addEventListener('click', startPomodoroFn);
pausePomodoro.addEventListener('click', pausePomodoroFn);
resetPomodoro.addEventListener('click', resetPomodoroFn);
clearRecordsBtn.addEventListener('click', clearRecords);

// 模式切换通用函数
function switchMode(activeMode, activePanel) {
    const modes = [stopwatchMode, timerMode, pomodoroMode];
    const panels = [stopwatch, timer, pomodoro];

    modes.forEach(mode => mode.classList.remove('active'));
    panels.forEach(panel => panel.classList.add('hidden'));

    activeMode.classList.add('active');
    activePanel.classList.remove('hidden');
    pauseAll();
}

pomodoroMode.addEventListener('click', () => switchMode(pomodoroMode, pomodoro));
stopwatchMode.addEventListener('click', () => switchMode(stopwatchMode, stopwatch));
timerMode.addEventListener('click', () => switchMode(timerMode, timer));

// pauseAll函数 - 暂停所有计时器
function pauseAll() {
    // 停止秒表
    if (stopwatchRunning) {
        stopwatchRunning = false;
        if (timerWorker) {
            timerWorker.postMessage({
                command: 'PAUSE_STOPWATCH'
            });
        }
        startStopwatch.disabled = false;
        pauseStopwatch.disabled = true;
        lapStopwatch.disabled = true;
    }

    // 停止倒计时
    if (timerRunning) {
        timerRunning = false;
        if (timerWorker) {
            timerWorker.postMessage({
                command: 'PAUSE_TIMER'
            });
        }
        startTimer.disabled = false;
        pauseTimer.disabled = true;
        hoursInput.disabled = false;
        minutesInput.disabled = false;
        secondsInput.disabled = false;
        timerDisplay.classList.remove('pulse');
    }

    // 停止番茄钟
    if (pomodoroRunning) {
        pausePomodoroFn();
    }
}

// 键盘快捷键支持番茄钟
document.addEventListener('keydown', (e) => {
    // 空格键控制开始/暂停
    if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        if (!stopwatch.classList.contains('hidden')) {
            if (stopwatchRunning) {
                pauseStopwatchFn();
            } else {
                startStopwatchFn();
            }
        } else if (!timer.classList.contains('hidden')) {
            if (timerRunning) {
                pauseTimerFn();
            } else {
                startTimerFn();
            }
        } else if (!pomodoro.classList.contains('hidden')) {
            if (pomodoroRunning) {
                pausePomodoroFn();
            } else {
                startPomodoroFn();
            }
        }
    }

    // R键重置
    if (e.code === 'KeyR' && e.ctrlKey) {
        e.preventDefault();
        if (!stopwatch.classList.contains('hidden')) {
            resetStopwatchFn();
        } else if (!timer.classList.contains('hidden')) {
            resetTimerFn();
        } else if (!pomodoro.classList.contains('hidden')) {
            resetPomodoroFn();
        }
    }

    // L键计次（仅在秒表模式下）
    if (e.code === 'KeyL' && !stopwatch.classList.contains('hidden') && stopwatchRunning) {
        lapStopwatchFn();
    }
});

// 初始化番茄钟
initPomodoro();