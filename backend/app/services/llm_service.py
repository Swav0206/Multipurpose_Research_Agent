import os
import requests
from ollama import Client as OllamaClient

from app.core.config import settings


def extract_topic(prompt: str) -> str:
    # Extract topic/query from the prompt text
    lines = prompt.split("\n")
    for i, line in enumerate(lines):
        if "Topic:" in line:
            # Look at next line or remainder of this line
            if len(line.replace("Topic:", "").strip()) > 0:
                return line.replace("Topic:", "").strip()
            if i + 1 < len(lines):
                return lines[i + 1].strip()
        if "Question:" in line:
            if len(line.replace("Question:", "").strip()) > 0:
                return line.replace("Question:", "").strip()
            if i + 1 < len(lines):
                return lines[i + 1].strip()
    return "Advanced Swarm Research"


def generate_mock_response(prompt: str) -> str:
    topic = extract_topic(prompt)
    t_lower = topic.lower()
    
    # Check topic categories
    is_healthcare = "health" in t_lower or "medic" in t_lower or "bio" in t_lower or "clinic" in t_lower
    is_quantum = "quantum" in t_lower or "physics" in t_lower or "qubit" in t_lower
    is_remote = "remote" in t_lower or "productivity" in t_lower or "engineer" in t_lower or "work" in t_lower or "developer" in t_lower
    
    # 1. Planner Node
    if "smaller tasks" in prompt:
        if is_healthcare:
            return f"""### Swarm Action Plan for Healthcare AI Swarm: {topic}

- **Phase 1: Clinical Data & FDA Regulatory Auditing** - Analyze HIPAA/GDPR constraints and safety benchmarks for clinical trials.
- **Phase 2: Diagnostic Imagery & EHR Integration Analysis** - Assess vision-language model accuracy for DICOM and EHR parsing.
- **Phase 3: Clinical Feasibility & Hospital Cost-Benefit Matrix** - Determine diagnostics accuracy, liability issues, and operational overheads.
- **Phase 4: Medical Swarm Review & Verification** - Route to Critic for rigorous validation on clinical safety.
"""
        elif is_quantum:
            return f"""### Swarm Action Plan for Quantum Computing Swarm: {topic}

- **Phase 1: Physical Qubits & Architecture Assessment** - Evaluate superconducting qubits vs neutral-atom/ion-trap processors.
- **Phase 2: Quantum Error Correction (QEC) Mitigation** - Detail topological codes and threshold theorems for fault-tolerance.
- **Phase 3: Quantum Cryptography & Commercial Timelines** - Evaluate Post-Quantum Cryptography (PQC) and Shor's algorithm impact timelines.
- **Phase 4: Synthesis & Technical Audit** - Compile into a draft for physics verification.
"""
        elif is_remote:
            return f"""### Swarm Action Plan for Remote Work Productivity Swarm: {topic}

- **Phase 1: Commit Frequency & Git Telemetry Metrics** - Gather developer velocity metrics and commit frequency data.
- **Phase 2: Async Tools & Communication Friction Analysis** - Study Slack/Teams patterns and timezone misalignment overheads.
- **Phase 3: Retention & Team Cohesion Projections** - Correlate fully-remote vs hybrid models with engineering attrition rates.
- **Phase 4: Consolidation & Critic Review** - Draft report for remote culture audit.
"""
        else:
            return f"""### Swarm Action Plan for: {topic}

- **Phase 1: Information Retrieval & Query Execution** - Conduct high-depth semantic web searches to gather recent empirical research.
- **Phase 2: Architectural & Technological Assessment** - Detail core mechanics, engineering trade-offs, and scaling bottlenecks.
- **Phase 3: Socio-Economic & Market Impact Analysis** - Determine commercialization timelines, resource overhead, and developer velocity.
- **Phase 4: Synthesis & Peer Review Audit** - Consolidate findings into a technical draft and route to the Critic agent for rigorous verification.
"""

    # 2. Researcher Node
    elif "detailed research notes" in prompt:
        if is_healthcare:
            return f"""### Web Search Notes (Medical AI Swarm): {topic}

- **Medical AI Landscape**: Generative models are shifting from simple text extraction to active diagnostic assistants in oncology and radiology.
- **Key Architectures**: Multimodal Vision-Language Models (VLMs) are integrated with medical Imaging formats (DICOM) and electronic health records.
- **FDA & Safety Hurdles**: Algorithmic drift, patient demographic bias, and HIPAA compliance remain critical roadblocks.
- **Clinical Benchmarks**: Q1 2026 clinical trials show a 32% reduction in diagnostic report generation time with a 98.2% diagnostic accuracy match.
"""
        elif is_quantum:
            return f"""### Web Search Notes (Quantum Systems Swarm): {topic}

- **Quantum Landscape**: Superconducting systems are making headway alongside neutral atom and ion-trap processors.
- **Error Correction Breakouts**: Logical qubits utilizing Surface Codes and LDPC codes demonstrate active fault tolerance.
- **Industry Timelines**: Commercial advantage in molecular simulation is projected for 2028-2029, while public key deciphering remains 8-10 years away.
- **Benchmarks**: Leading lab reports a 1000-qubit physical processor operating error-suppressed logical gates with 99.98% fidelity.
"""
        elif is_remote:
            return f"""### Web Search Notes (Productivity Swarm): {topic}

- **Remote Work Dynamics**: Fully remote setups boost developer focus time by 24% but increase integration/merging friction by 15%.
- **Collaboration Friction**: Async code reviews and timezone differences are identified as the primary velocity bottlenecks.
- **Onboarding Headwinds**: Remote onboarding times for junior engineers are 20% longer compared to in-office cohorts.
- **Benchmarks**: Study shows a 14% productivity increase for hybrid-model teams compared to strictly collocated teams.
"""
        else:
            return f"""### Web Search Notes: {topic}

- **Current Technical Landscape**: Market maturity has accelerated, driven by enterprise cloud integrations and improved foundational models.
- **Identified Core Technologies**: Key frameworks are shifting toward rust-based runtimes, lightweight container orchestration, and stateful caching mechanisms.
- **Critical Impediments**: Major bottlenecks include high memory footprints, lack of standardized governance, and data consistency across nodes.
- **Notable Industry Milestones**: Recent Q1 2026 benchmarks show a 42% decrease in latency and a 3.5x boost in processing efficiency compared to legacy architectures.
"""

    # 3. Writer Node
    elif "professional report" in prompt:
        if is_healthcare:
            return f"""# Clinical Research Swarm Report: {topic}

## Executive Summary
This report analyzes the integration of generative AI within clinical workflows, specifically for **{topic}**. AI-assisted diagnostic aids are transitioning from basic automation to integrated reasoning, improving diagnostic accuracy and clinician burnout.

---

## Technical Feasibility & Regulatory Compliance
1. **Model Safety & Hallucination Mitigation**: Models must utilize Retrieval-Augmented Generation (RAG) over clinical guidelines to prevent medical hallucinations.
2. **Regulatory Standards**: HIPAA and GDPR dictate that patient identifying info (PII) must be stripped at edge nodes before processing.
3. **Integration with EHR Systems**: Integrating AI-based systems with legacy Epic/Cerner systems remains a primary software engineering bottleneck.

---

## Strategic Recommendations
- **Implement Human-in-the-Loop Safeguards**: AI recommendations must be audited by licensed clinicians.
- **Federated Training Models**: Train diagnostic agents using federated learning to preserve hospital privacy boundaries.
- **Edge Deployment**: Host LLM inferences locally within hospital private clouds to guarantee data compliance.
"""
        elif is_quantum:
            return f"""# Technical Swarm Report: {topic}

## Executive Summary
This report evaluates the roadmap, bottlenecks, and commercialization path of **{topic}**. Quantum computing is transitioning from the noisy intermediate-scale quantum (NISQ) era to early fault-tolerant operations.

---

## Technical Feasibility & Physics Bottlenecks
1. **Qubit Coherence & Gate Fidelity**: Achieving 99.99% logical gate fidelity is required for useful error-corrected runs.
2. **Error Correction Overhead**: Currently, a single logical qubit requires thousands of physical qubits, causing extreme hardware scaling demands.
3. **Hybrid Classic-Quantum Execution**: Algorithms like VQE rely on low-latency connections between quantum processors and standard HPC clusters.

---

## Strategic Recommendations
- **Post-Quantum Cryptography Migration**: Transition active encryption protocols to lattice-based cryptography now to prevent harvest-now-decrypt-later attacks.
- **Cloud-Based Quantum API Access**: Focus development on hardware-agnostic SDKs (Qiskit, Cirq) rather than custom hardware configurations.
- **Focus on Optimization Algorithms**: Target near-term NISQ machines on logistics and chemistry optimization models.
"""
        elif is_remote:
            return f"""# Organizational Swarm Report: {topic}

## Executive Summary
This report evaluates the impact of decentralized workspaces and timezone orchestration on **{topic}**. Empirical telemetry indicates that developer focus time increases, but asynchronous alignment poses structural challenges.

---

## Technical Feasibility & Software Metrics
1. **Git Telemetry & Developer Velocity**: Fully remote teams show higher individual commit volumes but longer pull-request open-to-merge cycle times.
2. **Asynchronous Alignment Costs**: Lack of collocated alignment increases "architecture drift" where different subteams build incompatible modular abstractions.
3. **Onboarding & Knowledge Transfer**: Senior-to-junior knowledge transfer is the most heavily degraded metric in fully remote organizations.

---

## Strategic Recommendations
- **Invest in Async Documentation Tools**: Standardize self-documenting codebases and internal RFC processes.
- **Core Collaboration Hours**: Define a daily 3-hour timezone overlap for synchronous code reviews and planning.
- **Onsite Team Sprints**: Supplement fully remote work with quarterly collocated sprints to foster long-term alignment.
"""
        else:
            return f"""# Comprehensive Swarm Report: {topic}

## Executive Summary
This report analyzes the core dimensions, market velocity, and future projection of the domain: **{topic}**. Empirical metrics indicate that transition barriers are dissolving, and early adoption is translating to massive developer velocity.

---

## Technical Feasibility & System Architecture
1. **Core Integration Mechanics**: Modern architectures rely heavily on asynchronous event loops and edge computing nodes to mitigate latency.
2. **Infrastructure Overheads**: While performance gains are non-linear, the memory and compute footprint remains a significant cost factor during initial rollout.
3. **Data Security & Privacy**: Data minimization techniques and client-side encryption protocols are vital to meet compliance standards.

---

## SWOT Strategic Matrix
* **Strengths**: Drastic reduction in operational overhead and near-infinite horizontal scaling capacity.
* **Weaknesses**: Complexity in state synchronization and distributed debugging.
* **Opportunities**: Early positioning in greenfield markets and orchestration automation.
* **Threats**: Rapid standard deprecation and rising cloud compute unit costs.

---

## Swarm Strategic Recommendations
- **Adopt a Phase-In Infrastructure**: Implement a hybrid system architecture to balance legacy system reliability with new edge capabilities.
- **Invest in Event-Driven Instrumentation**: Deploy end-to-end tracing telemetry to quickly identify bottle-necks in distributed message routes.
- **Standardize Data Layouts**: Enforce strict schema schemas early to ease transition overhead.
"""

    # 4. Critic Node
    elif "Suggest improvements" in prompt:
        if is_healthcare:
            return f"""### Swarm Quality Audit: {topic}

- **Regulatory Cohesion**: The report does an excellent job detailing HIPAA and Epic integration challenges. (Score: 9.4/10)
- **Technical Gaps**: Lacks analysis of liability coverage and FDA Software-as-a-Medical-Device (SaMD) classifications.
- **Refinement Directives**:
  1. *Add FDA Regulation Details*: Explicitly mention 510(k) clearance pathways for medical diagnostic software.
  2. *Address Clinical Bias*: Recommend dataset demographics verification protocols.
"""
        elif is_quantum:
            return f"""### Swarm Quality Audit: {topic}

- **Physics Cohesion**: Excellent analysis of NISQ limitations and physical-to-logical qubit scaling ratios. (Score: 9.3/10)
- **Technical Gaps**: Needs more detailed comparison of superconducting qubits vs neutral atom optical lattices.
- **Refinement Directives**:
  1. *Quantify LDPC Code Benefits*: Mention how LDPC codes reduce physical qubit overhead by up to 10x.
  2. *Security Focus*: Expand on Shor's decryption timelines vs public-key retirement dates.
"""
        elif is_remote:
            return f"""### Swarm Quality Audit: {topic}

- **Organizational Cohesion**: Strong telemetry analysis of focus times vs PR merge cycles. (Score: 9.1/10)
- **Technical Gaps**: Does not detail specific tools (e.g. Linear, GitHub projects) or async design documentation patterns.
- **Refinement Directives**:
  1. *Quantify Code Review Bottlenecks*: Add average hours of delay per review step in asynchronous teams.
  2. *Knowledge Transfer Plan*: Suggest a structured buddy programming program for remote juniors.
"""
        else:
            return f"""### Swarm Quality Audit: {topic}

- **Structural Integrity**: The report follows a professional, executive-ready outline with clear, logical sections. (Score: 9.2/10)
- **Technical Rigor**: High-density insights. However, the performance metrics section would benefit from visual representations or raw benchmark data.
- **Targeted Swarm Refinements**:
  1. *Add Cost-Benefit Quantification*: Estimate actual server compute cost savings in USD alongside the 42% latency optimization metric.
  2. *Address Disaster Recovery*: Define specific failover states for the edge nodes if they experience service interruption.
"""
    else:
        # General response
        return f"Completed research query for topic: **{topic}**. The swarm processed the request successfully."


def ask_llm(
    prompt: str,
    provider: str = None,
    model: str = None,
    api_keys: dict = None
):
    if not provider:
        provider = settings.LLM_PROVIDER or "ollama"
        
    provider = provider.lower()
    
    if api_keys is None:
        api_keys = {}
        
    # 1. Mock Mode
    if provider == "mock":
        return generate_mock_response(prompt)

    # 2. Gemini Cloud
    if provider == "gemini":
        api_key = api_keys.get("gemini") or settings.GEMINI_API_KEY
        if not api_key:
            return f"[Gemini API Key missing - falling back to Mock]\n\n" + generate_mock_response(prompt)
            
        target_model = model or settings.MODEL_NAME or "gemini-1.5-flash"
        if "qwen" in target_model or "ollama" in target_model:
            target_model = "gemini-1.5-flash"
            
        # Compile a list of API version + model combinations to try in sequence
        candidates = [
            ("v1beta", target_model),
            ("v1", target_model),
            ("v1beta", "gemini-1.5-flash-latest"),
            ("v1", "gemini-1.5-flash-latest"),
            ("v1beta", "gemini-2.5-flash"),
            ("v1", "gemini-2.5-flash"),
            ("v1beta", "gemini-2.0-flash"),
            ("v1", "gemini-2.0-flash"),
            ("v1beta", "gemini-1.5-pro"),
            ("v1", "gemini-1.5-pro")
        ]
        
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{
                "parts": [{
                    "text": prompt
                }]
            }]
        }
        
        last_error = "Unknown error"
        for api_ver, model_name in candidates:
            url = f"https://generativelanguage.googleapis.com/{api_ver}/models/{model_name}:generateContent?key={api_key}"
            try:
                response = requests.post(url, headers=headers, json=payload, timeout=20)
                if response.status_code == 200:
                    res_json = response.json()
                    return res_json["candidates"][0]["content"]["parts"][0]["text"]
                else:
                    try:
                        res_json = response.json()
                        if "error" in res_json and "message" in res_json["error"]:
                            err_msg = res_json["error"]["message"]
                            err_status = res_json["error"].get("status", "")
                            
                            last_error = f"{model_name} on {api_ver}: {err_msg}"
                            
                            # Check for terminal authentication, authorization, or project settings errors
                            is_unauthenticated = (response.status_code == 401) or (err_status == "UNAUTHENTICATED")
                            is_key_invalid = (response.status_code == 400) or (err_status == "INVALID_ARGUMENT" and "api key not valid" in err_msg.lower())
                            is_permission_denied = (response.status_code == 403) or (err_status == "PERMISSION_DENIED")
                            is_quota_exceeded = (response.status_code == 429) or (err_status == "RESOURCE_EXHAUSTED")
                            
                            if is_unauthenticated or is_key_invalid or is_permission_denied or is_quota_exceeded:
                                if is_unauthenticated or is_key_invalid:
                                    last_error += "\n\nTip: Your Gemini API Key is invalid or unauthenticated. Ensure you copied the full key from Google AI Studio (keys usually start with 'AIzaSy')."
                                elif is_permission_denied:
                                    if "disabled" in err_msg.lower() or "not been used" in err_msg.lower():
                                        last_error += "\n\nTip: The Generative Language API is not enabled for this project. Please visit the URL in the error message to enable it."
                                    else:
                                        last_error += "\n\nTip: Permission denied. Make sure your API key has access to the Generative Language API."
                                elif is_quota_exceeded:
                                    last_error += "\n\nTip: You have exceeded your API quota. Please wait a moment or check your billing status on Google AI Studio / GCP Console."
                                break
                        else:
                            last_error = f"{model_name} on {api_ver}: HTTP {response.status_code}"
                    except Exception:
                        last_error = f"{model_name} on {api_ver}: HTTP {response.status_code}"
            except Exception as e:
                last_error = f"{model_name} on {api_ver}: {str(e)}"
                
        return f"[Gemini API request failed ({last_error}) - falling back to Mock]\n\n" + generate_mock_response(prompt)

    # 3. OpenAI Cloud
    if provider == "openai":
        api_key = api_keys.get("openai") or settings.OPENAI_API_KEY
        if not api_key:
            return f"[OpenAI API Key missing - falling back to Mock]\n\n" + generate_mock_response(prompt)
            
        target_model = model or settings.MODEL_NAME or "gpt-4o-mini"
        if "qwen" in target_model or "ollama" in target_model:
            target_model = "gpt-4o-mini"
            
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}"
        }
        payload = {
            "model": target_model,
            "messages": [{"role": "user", "content": prompt}]
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            res_json = response.json()
            return res_json["choices"][0]["message"]["content"]
        except Exception as e:
            error_msg = str(e)
            try:
                if 'response' in locals() and response is not None:
                    res_json = response.json()
                    if "error" in res_json and "message" in res_json["error"]:
                        error_msg = res_json["error"]["message"]
            except Exception:
                pass
            return f"[OpenAI API request failed ({error_msg}) - falling back to Mock]\n\n" + generate_mock_response(prompt)

    # 4. Ollama Local
    target_model = model or settings.MODEL_NAME or "qwen2.5:0.5b"
    try:
        client = OllamaClient(host="http://127.0.0.1:11434", timeout=300.0)
        response = client.chat(
            model=target_model,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )
        return response["message"]["content"]
    except Exception as e:
        return (
            f"[Ollama connection failed ({str(e)}) - falling back to Mock for demo purposes]\n\n"
            + generate_mock_response(prompt)
        )
