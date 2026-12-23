package ir.yadavar.check.ui

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import ir.yadavar.check.backup.Backup
import ir.yadavar.check.data.CheckRepository
import ir.yadavar.check.domain.AppSettings
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.ReminderProfile
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate

class BoardViewModel(app: Application) : AndroidViewModel(app) {
    private val repo = CheckRepository.get(app)
    val checks = repo.observe().stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
    private val _settings = MutableStateFlow(repo.readSettings())
    val settings = _settings.asStateFlow()
    private val _message = MutableStateFlow<String?>(null)
    val message = _message.asStateFlow()

    fun consumeMessage() { _message.value = null }

    fun add(
        kind: CheckKind,
        amount: Long,
        due: LocalDate,
        party: String,
        sayadi: String,
        bank: String,
        note: String,
        profile: ReminderProfile,
    ) = viewModelScope.launch {
        if (amount <= 0 || party.isBlank()) {
            _message.value = "مبلغ و طرف حساب لازم است"
            return@launch
        }
        repo.add(kind, amount, due, party, sayadi, bank, note, profile)
        _message.value = "چک ثبت شد"
    }

    fun setStatus(id: String, status: CheckStatus) = viewModelScope.launch {
        repo.setStatus(id, status)
        _message.value = statusLabel(status)
    }

    fun snoozeNext(id: String) = viewModelScope.launch {
        repo.snoozeNext(id)
        _message.value = "یادآوری به نوبت بعد رفت"
    }

    fun snoozeTomorrow(id: String) = viewModelScope.launch {
        repo.snoozeTomorrow(id)
        _message.value = "به فردا موکول شد"
    }

    fun delete(id: String) = viewModelScope.launch { repo.delete(id) }

    fun saveSettings(settings: AppSettings) = viewModelScope.launch {
        repo.updateSettings(settings)
        _settings.value = settings
    }

    fun resetSample() = viewModelScope.launch {
        repo.resetSample()
        _settings.value = AppSettings()
        _message.value = "داده‌های نمونه برگشت"
    }

    fun exportJson(uri: Uri) = write(uri) { Backup.toJson(checks.value, settings.value) }

    fun exportCsv(uri: Uri) = write(uri) { Backup.toCsv(checks.value) }

    fun importJson(uri: Uri) = viewModelScope.launch {
        val raw = getApplication<Application>().contentResolver.openInputStream(uri)?.use { it.readBytes().decodeToString() }
            ?: return@launch
        runCatching { Backup.fromJson(raw) }
            .onSuccess { (list, settings) ->
                repo.replaceAll(list, settings)
                if (settings != null) _settings.value = settings
                _message.value = "${list.size} چک وارد شد"
            }
            .onFailure { _message.value = "فایل JSON خوانده نشد" }
    }

    private fun write(uri: Uri, body: () -> String) = viewModelScope.launch {
        getApplication<Application>().contentResolver.openOutputStream(uri)?.use {
            it.write(body().toByteArray())
        }
        _message.value = "فایل ذخیره شد"
    }
}
