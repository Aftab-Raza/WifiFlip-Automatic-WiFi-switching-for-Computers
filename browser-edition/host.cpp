#include "wlan.h"
#include <QCoreApplication>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QLockFile>
#include <QDir>
#include <QThread>
#include <QElapsedTimer>
#include <cstdio>
#include <io.h>
#include <fcntl.h>

QJsonObject handle(const QJsonObject& request) {
    Wlan wlan;
    auto state = wlan.read();
    auto error = [](QString reason) { return QJsonObject{{"error",reason}}; };
    if (!state.error.isEmpty()) return error(state.error);
    const auto type = request["type"].toString();
    if (type == "status" || type == "scan") {
        if (type == "scan") {
            const auto problem = wlan.scan(state.adapter);
            if (!problem.isEmpty()) return error(problem);
            QThread::msleep(2500);
            state = wlan.read();
            if (!state.error.isEmpty()) return error(state.error);
        }
        return {{"current",state.current}, {"saved",QJsonArray::fromStringList(state.saved)},
                {"visible",QJsonArray::fromStringList(state.visible.values())}};
    }
    if (type != "connect") return error("Unknown request");
    const auto name = request["profile"].toString();
    QLockFile lock(QDir::tempPath()+"/wififlip-wlan-switch.lock");
    if (!lock.tryLock()) return error("Another switch is in progress.");
    if (state.current != request["expected"].toString()) return error("Connection changed. Refresh and retry.");
    if (name.isEmpty() || !state.saved.contains(name) || !state.visible.contains(name))
        return error("Selected profile is unavailable.");
    if (state.current != name) {
        auto problem = wlan.connectProfile(state.adapter,name);
        if (!problem.isEmpty()) return error(problem);
        QElapsedTimer timer;
        timer.start();
        do {
            QThread::msleep(350);
            auto observed = wlan.read();
            if (!observed.error.isEmpty()) return error(observed.error);
            if (!IsEqualGUID(observed.adapter,state.adapter)) return error("Wi-Fi adapter changed.");
            if (observed.current == name) return {{"current",name}};
        } while (timer.elapsed() < 15000);
        return error("Windows did not confirm the requested connection.");
    }
    return {{"current",name}};
}

int main(int argc, char** argv) {
    QCoreApplication app(argc,argv);
    if (argc < 2 || QByteArray(argv[1]) != "chrome-extension://dbekdbgooccinoiihhnkjmpbjjnobfia/") return 1;
    _setmode(_fileno(stdin),_O_BINARY);
    _setmode(_fileno(stdout),_O_BINARY);
    quint32 length=0;
    if (fread(&length,4,1,stdin)!=1 || !length || length>4096) return 1;
    QByteArray data(length,0);
    if (fread(data.data(),1,length,stdin)!=length) return 1;
    auto bytes=QJsonDocument(handle(QJsonDocument::fromJson(data).object())).toJson(QJsonDocument::Compact);
    length=static_cast<quint32>(bytes.size());
    if (fwrite(&length,4,1,stdout)!=1 || fwrite(bytes.constData(),1,length,stdout)!=length) return 1;
    return fflush(stdout);
}
