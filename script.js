document.addEventListener('DOMContentLoaded', function() {
    // DOM元素引用
    const introScreen = document.getElementById('intro-screen');
    const testScreen = document.getElementById('test-screen');
    const resultsScreen = document.getElementById('results-screen');
    const startTestBtn = document.getElementById('start-test');
    const restartTestBtn = document.getElementById('restart-test');
    const prevQuestionBtn = document.getElementById('prev-question');
    const nextQuestionBtn = document.getElementById('next-question');
    const progressBar = document.getElementById('progress-bar');
    const questionCount = document.getElementById('question-count');
    const questionCategory = document.getElementById('question-category');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const resultsChartContainer = document.getElementById('results-chart-container');

    // 测试状态
    let currentQuestionIndex = 0;
    let userAnswers = {};
    let testResults = {};

    // 初始化测试
    startTestBtn.addEventListener('click', startTest);
    restartTestBtn.addEventListener('click', restartTest);
    prevQuestionBtn.addEventListener('click', showPreviousQuestion);
    nextQuestionBtn.addEventListener('click', showNextQuestion);

    function startTest() {
        // 重置测试状态
        currentQuestionIndex = 0;
        userAnswers = {};
        testResults = {};

        // 隐藏介绍屏幕，显示测试屏幕
        introScreen.classList.remove('active');
        testScreen.classList.add('active');

        // 显示第一个问题
        displayQuestion(currentQuestionIndex);
        updateProgress();
    }

    function restartTest() {
        resultsScreen.classList.remove('active');
        introScreen.classList.add('active');

        // 销毁现有图表
        if (window.resultsChart) {
            window.resultsChart.destroy();
        }
    }

    function displayQuestion(index) {
        if (index < 0 || index >= questions.length) return;

        const question = questions[index];
        questionCategory.textContent = `类别: ${question.category}`;
        questionText.textContent = question.question;
        optionsContainer.innerHTML = '';

        // 创建选项按钮
        question.options.forEach((option, optionIndex) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.textContent = option;
            optionElement.addEventListener('click', () => selectOption(index, optionIndex));

            // 如果已有选择，高亮显示
            if (userAnswers[index] === optionIndex) {
                optionElement.classList.add('selected');
            }

            optionsContainer.appendChild(optionElement);
        });

        // 更新导航按钮状态
        prevQuestionBtn.disabled = index === 0;
        nextQuestionBtn.textContent = index === questions.length - 1 ? '查看结果' : '下一题';
    }

    function selectOption(questionIndex, optionIndex) {
        // 存储选择的答案
        userAnswers[questionIndex] = optionIndex;

        // 高亮选中的选项
        const options = optionsContainer.querySelectorAll('.option');
        options.forEach((opt, idx) => {
            if (idx === optionIndex) {
                opt.classList.add('selected');
            } else {
                opt.classList.remove('selected');
            }
        });
    }

    function showPreviousQuestion() {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            displayQuestion(currentQuestionIndex);
            updateProgress();
        }
    }

    function showNextQuestion() {
        // 如果还没有回答当前问题，提示用户
        if (userAnswers[currentQuestionIndex] === undefined) {
            alert('请选择一个答案再继续');
            return;
        }

        if (currentQuestionIndex < questions.length - 1) {
            currentQuestionIndex++;
            displayQuestion(currentQuestionIndex);
            updateProgress();
        } else {
            // 所有问题已回答，计算结果
            calculateResults();
            displayResults();
        }
    }

    function updateProgress() {
        const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
        progressBar.style.width = `${progress}%`;
        questionCount.textContent = `问题 ${currentQuestionIndex + 1}/${questions.length}`;
    }

    function calculateResults() {
        // 初始化每个类别的分数
        const categories = [...new Set(questions.map(q => q.category))];
        categories.forEach(category => {
            testResults[category] = { score: 0, count: 0 };
        });

        // 计算每个问题的得分并累加到相应类别
        questions.forEach((question, index) => {
            const selectedOption = userAnswers[index];
            if (selectedOption !== undefined) {
                // 选项得分：0=4分, 1=3分, 2=2分, 3=1分
                const score = 4 - selectedOption;
                testResults[question.category].score += score;
                testResults[question.category].count++;
            }
        });

        // 计算每个类别的平均得分
        categories.forEach(category => {
            if (testResults[category].count > 0) {
                testResults[category].average = 
                    (testResults[category].score / testResults[category].count).toFixed(1);
            } else {
                testResults[category].average = 0;
            }
        });
    }

    // 天赋描述和建议
    const talentDescriptions = {
        "语言": {
            description: "你在语言天赋方面表现突出，擅长沟通、写作和理解文字内容。",
            suggestion: "适合从事写作、编辑、翻译或教学等职业。"
        },
        "逻辑-算数": {
            description: "你的逻辑思维和数学能力很强，擅长分析问题和寻找规律。",
            suggestion: "适合从事科学研究、数据分析、编程或金融等领域的工作。"
        },
        "空间": {
            description: "你拥有出色的空间想象能力，擅长理解三维空间关系。",
            suggestion: "适合从事建筑设计、工程、艺术或导航相关工作。"
        },
        "内省": {
            description: "你有很强的自我认知能力，善于反思和理解自己的情感与动机。",
            suggestion: "适合从事心理咨询、哲学研究或需要自我管理的职业。"
        },
        "人际": {
            description: "你擅长理解他人和与人相处，拥有良好的沟通和社交能力。",
            suggestion: "适合从事管理、销售、人力资源或社会工作等职业。"
        },
        "身体-动觉": {
            description: "你拥有良好的身体协调性和运动能力，擅长动手操作。",
            suggestion: "适合从事体育、舞蹈、外科医生或手工艺等需要精细动作的职业。"
        },
        "音乐": {
            description: "你对音乐有敏锐的感知力，可能擅长演奏、作曲或欣赏音乐。",
            suggestion: "适合从事音乐创作、表演、音乐教育或音频工程等领域。"
        },
        "自然": {
            description: "你对自然环境和生物有浓厚兴趣，善于观察和理解自然现象。",
            suggestion: "适合从事生物学、环境科学、农业或户外教育等工作。"
        },
        "创造": {
            description: "你富有创造力，擅长提出新想法和解决问题的创新方法。",
            suggestion: "适合从事设计、广告、创业或艺术创作等需要创新思维的职业。"
        },
        "美学": {
            description: "你对美有敏锐的感知力，擅长欣赏和创造美的事物。",
            suggestion: "适合从事艺术、设计、时尚或室内装饰等领域的工作。"
        }
    };

    function displayResults() {
        // 隐藏测试屏幕，显示结果屏幕
        testScreen.classList.remove('active');
        resultsScreen.classList.add('active');

        // 准备图表数据
        const categories = Object.keys(testResults);
        const scores = categories.map(category => testResults[category].average);
        const backgroundColors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#C9CBCF', '#6B5B95', '#88B04B', '#F7CAC9'
        ];

        // 创建结果图表
        const ctx = document.getElementById('results-chart').getContext('2d');
        window.resultsChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: categories,
                datasets: [{
                    label: '天赋得分',
                    data: scores,
                    backgroundColor: 'rgba(74, 111, 165, 0.2)',
                    borderColor: 'rgba(74, 111, 165, 1)',
                    pointBackgroundColor: backgroundColors,
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: backgroundColors
                }]
            },
            options: {
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 4,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `得分: ${context.raw}`;
                            }
                        }
                    }
                }
            }
        });

        // 生成文字汇总
        const resultsSummary = document.getElementById('results-summary');
        let highestTalent = '';
        let highestScore = 0;

        // 找出最高得分的天赋
        categories.forEach(category => {
            if (parseFloat(scores[categories.indexOf(category)]) > highestScore) {
                highestScore = parseFloat(scores[categories.indexOf(category)]);
                highestTalent = category;
            }
        });

        // 获取最高天赋的描述和建议
        const talentInfo = talentDescriptions[highestTalent];
        resultsSummary.innerHTML = `
            <h3>天赋解读</h3>
            <p>根据你的测试结果，你的${highestTalent}天赋最为突出，得分为${highestScore}分。</p>
            <p>${talentInfo.description}</p>
            <p><strong>发展建议：</strong>${talentInfo.suggestion}</p>
            <p>你的天赋组合表明你具有独特的优势，建议在相关领域继续发展，充分发挥你的潜能。</p>
        `;

        // 显示详细结果
        const resultsDetails = document.getElementById('results-details');
        resultsDetails.innerHTML = '';

        categories.forEach((category, index) => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            resultItem.innerHTML = `
                <div class="result-score">${scores[index]}</div>
                <div class="result-label">${category}</div>
            `;
            resultsDetails.appendChild(resultItem);
        });
    }
});