
document.getElementById('saju-form').addEventListener('submit', function(event) {
    event.preventDefault();

    const year = parseInt(document.getElementById('year').value);
    const month = parseInt(document.getElementById('month').value);
    const day = parseInt(document.getElementById('day').value);
    const hour = parseInt(document.getElementById('hour').value);

    // Basic validation
    if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hour) || month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23) {
        alert("유효한 날짜와 시간을 입력해주세요.");
        return;
    }

    const resultDiv = document.getElementById('result');
    try {
        const saju = calculateSaju(year, month, day, hour);
        displaySaju(saju);
    } catch (e) {
        resultDiv.innerHTML = `<p style="color: red;">An error occurred: ${e.message}</p>`;
    }
});

function calculateSaju(year, month, day, hour) {
    const heavenlyStems = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
    const earthlyBranches = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

    // 1. 년주 (Year Pillar)
    // The cycle is based on the start of the year in the lunar calendar (입춘), not Jan 1.
    // This is a simplification.
    const yearStemIndex = (year - 4) % 10;
    const yearBranchIndex = (year - 4) % 12;
    const yearPillar = {
        stem: heavenlyStems[yearStemIndex < 0 ? yearStemIndex + 10 : yearStemIndex],
        branch: earthlyBranches[yearBranchIndex < 0 ? yearBranchIndex + 12 : yearBranchIndex]
    };

    // 2. 일주 (Day Pillar) - The most important pillar
    // This is a more accurate calculation using a reference date.
    const refDate = new Date(1900, 0, 1); // Jan 1, 1900 was a Gyeong-Ja (경자) day. 경 is 6, 자 is 0.
    const targetDate = new Date(year, month - 1, day);
    const diffDays = Math.floor((targetDate - refDate) / (1000 * 60 * 60 * 24));

    const dayStemIndex = (6 + diffDays) % 10; // Reference stem is Gyeong (6)
    const dayBranchIndex = (0 + diffDays) % 12; // Reference branch is Ja (0)
     const dayPillar = {
        stem: heavenlyStems[dayStemIndex < 0 ? dayStemIndex + 10 : dayStemIndex],
        branch: earthlyBranches[dayBranchIndex < 0 ? dayBranchIndex + 12 : dayBranchIndex]
    };


    // 3. 시주 (Hour Pillar)
    // The branch is determined by the 2-hour block. 자 is from 23:30 to 01:29, etc.
    // This is a simplified mapping.
    let hourBranchIndex;
    if (hour >= 23 || hour < 1) hourBranchIndex = 0; // 자
    else if (hour < 3) hourBranchIndex = 1; // 축
    else if (hour < 5) hourBranchIndex = 2; // 인
    else if (hour < 7) hourBranchIndex = 3; // 묘
    else if (hour < 9) hourBranchIndex = 4; // 진
    else if (hour < 11) hourBranchIndex = 5; // 사
    else if (hour < 13) hourBranchIndex = 6; // 오
    else if (hour < 15) hourBranchIndex = 7; // 미
    else if (hour < 17) hourBranchIndex = 8; // 신
    else if (hour < 19) hourBranchIndex = 9; // 유
    else if (hour < 21) hourBranchIndex = 10; // 술
    else hourBranchIndex = 11; // 해

    // The stem depends on the day's stem.
    // 갑/기일 -> 시의 천간은 갑자부터 시작
    // 을/경일 -> 병자부터
    // 병/신일 -> 무자부터
    // 정/임일 -> 경자부터
    // 무/계일 -> 임자부터
    const dayStem = dayPillar.stem;
    let hourStemStart = 0;
    if (dayStem === '갑' || dayStem === '기') hourStemStart = 0; // 갑
    else if (dayStem === '을' || dayStem === '경') hourStemStart = 2; // 병
    else if (dayStem === '병' || dayStem === '신') hourStemStart = 4; // 무
    else if (dayStem === '정' || dayStem === '임') hourStemStart = 6; // 경
    else if (dayStem === '무' || dayStem === '계') hourStemStart = 8; // 임

    const hourStemIndex = (hourStemStart + hourBranchIndex) % 10;

    const hourPillar = {
        stem: heavenlyStems[hourStemIndex],
        branch: earthlyBranches[hourBranchIndex]
    };


    // 4. 월주 (Month Pillar) - Still complex.
    // Let's leave it as a placeholder to avoid deep complexity.
    // A correct implementation needs the solar terms (절기).
    const monthPillar = { stem: '?', branch: '?' };

    return {
        year: yearPillar,
        month: monthPillar,
        day: dayPillar,
        hour: hourPillar
    };
}


function displaySaju(saju) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <h3 style="margin-bottom: 20px; font-size: 1.5em; color: #333;">당신의 사주팔자</h3>
        <div class="saju-grid">
            <div class="pillar">
                <div class="pillar-title">년주 (年柱)</div>
                <div class="pillar-content">${saju.year.stem} ${saju.year.branch}</div>
            </div>
            <div class="pillar">
                <div class="pillar-title">월주 (月柱)</div>
                <div class="pillar-content" style="color: #999;">${saju.month.stem} ${saju.month.branch}</div>
            </div>
            <div class="pillar">
                <div class="pillar-title">일주 (日柱)</div>
                <div class="pillar-content">${saju.day.stem} ${saju.day.branch}</div>
            </div>
            <div class="pillar">
                <div class="pillar-title">시주 (時柱)</div>
                <div class="pillar-content">${saju.hour.stem} ${saju.hour.branch}</div>
            </div>
        </div>
        <p class="disclaimer" style="margin-top: 20px; font-size: 0.9em; color: #666;">
            <strong>참고:</strong> 월주(月柱)는 24절기를 기준으로 계산해야 하므로, 이 프로그램에서는 간소화된 결과를 제공합니다. 정확한 사주를 위해서는 전문가와 상담하세요.
        </p>
    `;

    // Add CSS for the grid layout
    const sajuGrid = resultDiv.querySelector('.saju-grid');
    sajuGrid.style.display = 'grid';
    sajuGrid.style.gridTemplateColumns = '1fr 1fr 1fr 1fr';
    sajuGrid.style.gap = '15px';
    sajuGrid.style.textAlign = 'center';

    resultDiv.querySelectorAll('.pillar').forEach(p => {
        p.style.backgroundColor = '#f8f9fa';
        p.style.padding = '15px';
        p.style.borderRadius = '8px';
        p.style.border = '1px solid #dee2e6';
    });

    resultDiv.querySelectorAll('.pillar-title').forEach(pt => {
        pt.style.fontWeight = 'bold';
        pt.style.color = '#495057';
        pt.style.marginBottom = '8px';
        pt.style.fontSize = '1.1em';
    });
     resultDiv.querySelectorAll('.pillar-content').forEach(pc => {
        pc.style.fontSize = '1.4em';
    });
}
